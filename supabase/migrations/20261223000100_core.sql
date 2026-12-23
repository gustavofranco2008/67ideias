-- Núcleo multiempresa: perfis, organizações e participação.

create schema if not exists private;
comment on schema private is 'Funções internas. Não é exposto pela API do Supabase.';

create type public.org_role as enum ('owner', 'admin', 'manager', 'seller');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  currency char(3) not null default 'BRL',
  locale text not null default 'pt-BR',
  timezone text not null default 'America/Sao_Paulo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.org_role not null default 'seller',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Alvo das FKs compostas: garante que responsáveis pertençam à mesma empresa.
  unique (organization_id, user_id)
);
create index organization_members_user_id_idx on public.organization_members (user_id);
