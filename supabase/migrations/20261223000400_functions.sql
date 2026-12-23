-- Funções e gatilhos. SECURITY DEFINER sempre com search_path vazio.

-- Consultas de participação usadas nas políticas RLS -------------------------
create function private.member_org_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select organization_id from public.organization_members where user_id = (select auth.uid());
$$;

create function private.org_ids_with_role(variadic p_roles public.org_role[])
returns setof uuid language sql stable security definer set search_path = '' as $$
  select organization_id from public.organization_members
  where user_id = (select auth.uid()) and role = any (p_roles);
$$;

create function private.coworker_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select user_id from public.organization_members
  where organization_id in (select private.member_org_ids());
$$;

-- Integridade dos registros ---------------------------------------------------
create function private.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create function private.lock_organization()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.organization_id is distinct from old.organization_id then
    raise exception 'A organização de um registro não pode ser alterada.' using errcode = '42501';
  end if;
  return new;
end $$;

-- Autoria definida pelo servidor, nunca pelo cliente. SECURITY INVOKER de propósito:
-- current_user distingue a API das ações internas (ex.: ON DELETE SET NULL).
create function private.stamp_author()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user = 'authenticated' then
    new.created_by := case when tg_op = 'INSERT' then auth.uid() else old.created_by end;
  end if;
  return new;
end $$;

create function private.sync_deal_dates()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'open' then
    new.closed_at := null;
    new.lost_reason := null;
  elsif tg_op = 'INSERT' or old.status is distinct from new.status then
    new.closed_at := now();
  end if;
  if tg_op = 'UPDATE' and new.stage_id is distinct from old.stage_id then
    new.stage_changed_at := now();
  end if;
  return new;
end $$;

-- Toda organização ativa mantém ao menos um owner. O lock serializa remoções simultâneas.
create function private.protect_last_owner()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'owner' and (tg_op = 'DELETE' or new.role <> 'owner') then
    perform 1 from public.organizations where id = old.organization_id for update;
    -- Não encontrada = a própria organização está sendo excluída em cascata.
    if found and not exists (
      select 1 from public.organization_members
      where organization_id = old.organization_id and role = 'owner' and id <> old.id
    ) then
      raise exception 'A organização precisa ter ao menos um proprietário.' using errcode = '23514';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

-- Auditoria: registra quais campos mudaram, não os valores, para não duplicar dados pessoais.
create function private.write_audit_log()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_new jsonb := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  v_old jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  v_row jsonb := case when tg_op = 'DELETE' then v_old else v_new end;
  v_org uuid := case when tg_table_name = 'organizations' then v_row ->> 'id' else v_row ->> 'organization_id' end;
  v_meta jsonb := '{}'::jsonb;
begin
  if not exists (select 1 from public.organizations where id = v_org) then
    return null;
  end if;
  if tg_op = 'UPDATE' then
    select jsonb_build_object('changed', coalesce(jsonb_agg(key order by key), '[]'::jsonb)) into v_meta
    from jsonb_each(v_new) where value is distinct from v_old -> key and key <> 'updated_at';
    if v_meta -> 'changed' = '[]'::jsonb then
      return null;
    end if;
  end if;
  if tg_table_name = 'organization_members' then
    v_meta := v_meta || jsonb_build_object(
      'user_id', v_row -> 'user_id', 'old_role', v_old -> 'role', 'new_role', v_new -> 'role');
  end if;
  insert into public.audit_logs (organization_id, actor_id, action, entity_type, entity_id, metadata)
  values (v_org, (select id from public.profiles where id = auth.uid()),
          lower(tg_op), tg_table_name, (v_row ->> 'id')::uuid, v_meta);
  return null;
end $$;

-- Aplicação dos gatilhos ------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['profiles','organizations','organization_members','customers','leads','pipelines',
    'pipeline_stages','deals','activities','notes','ai_conversations','subscriptions'] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function private.set_updated_at()', t);
  end loop;
  foreach t in array array['organization_members','customers','leads','pipelines','pipeline_stages','deals',
    'activities','notes','ai_conversations','ai_messages','subscriptions'] loop
    execute format('create trigger lock_organization before update on public.%I for each row execute function private.lock_organization()', t);
  end loop;
  foreach t in array array['customers','leads','deals','activities','notes'] loop
    execute format('create trigger stamp_author before insert or update on public.%I for each row execute function private.stamp_author()', t);
  end loop;
  foreach t in array array['organization_members','customers','leads','pipelines','pipeline_stages','deals','subscriptions'] loop
    execute format('create trigger write_audit_log after insert or update or delete on public.%I for each row execute function private.write_audit_log()', t);
  end loop;
end $$;

create trigger write_audit_log after insert or update on public.organizations
  for each row execute function private.write_audit_log();
create trigger sync_deal_dates before insert or update on public.deals
  for each row execute function private.sync_deal_dates();
create trigger protect_last_owner before update or delete on public.organization_members
  for each row execute function private.protect_last_owner();

-- Criação de organização e cadastro -------------------------------------------
create function private.provision_organization(p_user_id uuid, p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_org uuid;
  v_pipeline uuid;
begin
  insert into public.organizations (name) values (btrim(p_name)) returning id into v_org;
  insert into public.organization_members (organization_id, user_id, role) values (v_org, p_user_id, 'owner');
  insert into public.subscriptions (organization_id) values (v_org);
  insert into public.pipelines (organization_id, name, is_default)
  values (v_org, 'Funil de vendas', true) returning id into v_pipeline;
  insert into public.pipeline_stages (organization_id, pipeline_id, name, position, win_probability) values
    (v_org, v_pipeline, 'Prospecção', 0, 10),
    (v_org, v_pipeline, 'Qualificação', 1, 25),
    (v_org, v_pipeline, 'Proposta', 2, 50),
    (v_org, v_pipeline, 'Negociação', 3, 75);
  return v_org;
end $$;

-- Cadastro atômico: usuário, perfil, organização e papel de owner na mesma transação.
-- Os metadados vêm do cliente: só servem para nomes, nunca para papéis ou IDs.
create function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_company text := left(btrim(new.raw_user_meta_data ->> 'company_name'), 120);
begin
  insert into public.profiles (id, full_name, email)
  values (new.id,
          coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'full_name'), 120), ''),
                   nullif(left(split_part(new.email, '@', 1), 120), ''), 'Usuário'),
          coalesce(new.email, ''));
  if char_length(v_company) >= 2 then
    perform private.provision_organization(new.id, v_company);
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.handle_user_email_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end $$;
create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function private.handle_user_email_change();

-- Usuários que já existiam antes desta migration.
insert into public.profiles (id, full_name, email)
select id, coalesce(nullif(left(split_part(email, '@', 1), 120), ''), 'Usuário'), coalesce(email, '') from auth.users
on conflict (id) do nothing;

-- Para contas autenticadas que ainda não têm organização.
create function public.create_organization(p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Autenticação necessária.' using errcode = '42501';
  end if;
  -- Serializa chamadas simultâneas do mesmo usuário (ex.: duplo clique).
  perform 1 from public.profiles where id = v_user for update;
  if exists (select 1 from public.organization_members where user_id = v_user) then
    raise exception 'Este usuário já participa de uma organização.' using errcode = '23505';
  end if;
  return private.provision_organization(v_user, p_name);
end $$;
