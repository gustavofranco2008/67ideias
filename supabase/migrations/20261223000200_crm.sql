-- CRM. Toda referência entre registros usa FK composta com organization_id:
-- mesmo alterando IDs, é impossível vincular dados de empresas diferentes.

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  type text not null default 'company' check (type in ('company', 'person')),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  document text check (document ~ '^([0-9]{11}|[0-9A-Z]{12}[0-9]{2})$'),
  email text,
  phone text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  owner_id uuid default auth.uid(),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id),
  foreign key (organization_id, owner_id)
    references public.organization_members (organization_id, user_id) on delete set null (owner_id)
);
comment on column public.customers.document is 'CPF ou CNPJ (inclusive alfanumérico), sem pontuação.';
create unique index customers_document_key on public.customers (organization_id, document) where document is not null;
create index customers_name_idx on public.customers (organization_id, name);
create index customers_owner_idx on public.customers (organization_id, owner_id);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  company_name text,
  email text,
  phone text,
  source text,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'qualified', 'disqualified', 'converted')),
  estimated_value numeric(14, 2) check (estimated_value >= 0),
  customer_id uuid,
  owner_id uuid default auth.uid(),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id),
  foreign key (organization_id, customer_id)
    references public.customers (organization_id, id) on delete set null (customer_id),
  foreign key (organization_id, owner_id)
    references public.organization_members (organization_id, user_id) on delete set null (owner_id)
);
comment on column public.leads.customer_id is 'Cliente gerado na conversão do lead.';
create index leads_status_idx on public.leads (organization_id, status, created_at desc);
create index leads_owner_idx on public.leads (organization_id, owner_id);
create index leads_customer_idx on public.leads (organization_id, customer_id);

create table public.pipelines (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id)
);
create unique index pipelines_one_default_idx on public.pipelines (organization_id) where is_default;

create table public.pipeline_stages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  pipeline_id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  position integer not null check (position >= 0),
  win_probability numeric(5, 2) not null default 0 check (win_probability between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, pipeline_id, id),
  unique (pipeline_id, position) deferrable initially immediate,
  foreign key (organization_id, pipeline_id)
    references public.pipelines (organization_id, id) on delete cascade
);

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  pipeline_id uuid not null,
  stage_id uuid not null,
  customer_id uuid,
  lead_id uuid,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  value numeric(14, 2) not null default 0 check (value >= 0),
  status text not null default 'open' check (status in ('open', 'won', 'lost')),
  lost_reason text,
  expected_close_date date,
  stage_changed_at timestamptz not null default now(),
  closed_at timestamptz,
  owner_id uuid default auth.uid(),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id),
  check ((status = 'open') = (closed_at is null)),
  -- NO ACTION: etapa com negócios não pode ser excluída, mas a exclusão da empresa funciona.
  foreign key (organization_id, pipeline_id, stage_id)
    references public.pipeline_stages (organization_id, pipeline_id, id),
  foreign key (organization_id, customer_id)
    references public.customers (organization_id, id) on delete set null (customer_id),
  foreign key (organization_id, lead_id)
    references public.leads (organization_id, id) on delete set null (lead_id),
  foreign key (organization_id, owner_id)
    references public.organization_members (organization_id, user_id) on delete set null (owner_id)
);
create index deals_stage_idx on public.deals (organization_id, pipeline_id, stage_id);
create index deals_status_idx on public.deals (organization_id, status, closed_at desc);
create index deals_customer_idx on public.deals (organization_id, customer_id);
create index deals_lead_idx on public.deals (organization_id, lead_id);
create index deals_owner_idx on public.deals (organization_id, owner_id);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  type text not null default 'task' check (type in ('task', 'call', 'meeting', 'email')),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text,
  due_at timestamptz,
  completed_at timestamptz,
  customer_id uuid,
  lead_id uuid,
  deal_id uuid,
  owner_id uuid default auth.uid(),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (organization_id, customer_id)
    references public.customers (organization_id, id) on delete cascade,
  foreign key (organization_id, lead_id)
    references public.leads (organization_id, id) on delete cascade,
  foreign key (organization_id, deal_id)
    references public.deals (organization_id, id) on delete cascade,
  foreign key (organization_id, owner_id)
    references public.organization_members (organization_id, user_id) on delete set null (owner_id)
);
create index activities_recent_idx on public.activities (organization_id, created_at desc);
create index activities_pending_idx on public.activities (organization_id, due_at) where completed_at is null;
create index activities_customer_idx on public.activities (organization_id, customer_id);
create index activities_lead_idx on public.activities (organization_id, lead_id);
create index activities_deal_idx on public.activities (organization_id, deal_id);
create index activities_owner_idx on public.activities (organization_id, owner_id);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  content text not null check (char_length(btrim(content)) between 1 and 10000),
  customer_id uuid,
  lead_id uuid,
  deal_id uuid,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(customer_id, lead_id, deal_id) = 1),
  foreign key (organization_id, customer_id)
    references public.customers (organization_id, id) on delete cascade,
  foreign key (organization_id, lead_id)
    references public.leads (organization_id, id) on delete cascade,
  foreign key (organization_id, deal_id)
    references public.deals (organization_id, id) on delete cascade
);
create index notes_customer_idx on public.notes (organization_id, customer_id, created_at desc);
create index notes_lead_idx on public.notes (organization_id, lead_id, created_at desc);
create index notes_deal_idx on public.notes (organization_id, deal_id, created_at desc);
