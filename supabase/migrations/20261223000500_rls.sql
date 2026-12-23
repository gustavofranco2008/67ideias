-- Privilégios e Row Level Security. Regra geral: tudo negado, liberações explícitas.
-- Comandos sem política/privilégio são negados de propósito (ver docs/ARQUITETURA.md).

revoke all on all tables in schema public from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant usage on schema private to authenticated;
grant execute on function private.member_org_ids(), private.coworker_ids(),
  private.org_ids_with_role(public.org_role[]) to authenticated;
grant execute on function public.create_organization(text) to authenticated;

grant all on all tables in schema public to service_role;

grant select on all tables in schema public to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant update (name) on public.organizations to authenticated;
grant delete on public.organizations to authenticated;
grant update (role) on public.organization_members to authenticated;
grant delete on public.organization_members to authenticated;
grant insert, update, delete on public.customers, public.leads, public.pipelines, public.pipeline_stages,
  public.deals, public.activities, public.notes, public.ai_conversations to authenticated;
grant insert on public.ai_messages to authenticated;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Perfis
create policy "ver próprio perfil e colegas" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or id in (select private.coworker_ids()));
create policy "editar próprio perfil" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Organizações (criação apenas pelo cadastro ou por create_organization)
create policy "membros veem a organização" on public.organizations for select to authenticated
  using (id in (select private.member_org_ids()));
create policy "owner e admin editam a organização" on public.organizations for update to authenticated
  using (id in (select private.org_ids_with_role('owner', 'admin')))
  with check (id in (select private.org_ids_with_role('owner', 'admin')));
create policy "owner exclui a organização" on public.organizations for delete to authenticated
  using (id in (select private.org_ids_with_role('owner')));

-- Membros (inclusão direta negada: ninguém entra em uma empresa sem convite)
create policy "membros veem a equipe" on public.organization_members for select to authenticated
  using (organization_id in (select private.member_org_ids()));
create policy "owner e admin alteram papéis" on public.organization_members for update to authenticated
  using (organization_id in (select private.org_ids_with_role('owner'))
    or (role <> 'owner' and organization_id in (select private.org_ids_with_role('admin'))))
  with check (organization_id in (select private.org_ids_with_role('owner'))
    or (role <> 'owner' and organization_id in (select private.org_ids_with_role('admin'))));
create policy "owner e admin removem; membro pode sair" on public.organization_members for delete to authenticated
  using (user_id = (select auth.uid())
    or organization_id in (select private.org_ids_with_role('owner'))
    or (role <> 'owner' and organization_id in (select private.org_ids_with_role('admin'))));

-- Clientes, leads, negócios e atividades:
-- todos os membros leem; seller escreve apenas no que é responsável; gestores escrevem em tudo.
do $$
declare
  t text;
  managers constant text := $q$organization_id in (select private.org_ids_with_role('owner', 'admin', 'manager'))$q$;
  writers constant text := managers ||
    $q$ or (owner_id = (select auth.uid()) and organization_id in (select private.member_org_ids()))$q$;
begin
  foreach t in array array['customers', 'leads', 'deals', 'activities'] loop
    execute format('create policy "membros leem" on public.%I for select to authenticated using (organization_id in (select private.member_org_ids()))', t);
    execute format('create policy "responsável ou gestor cria" on public.%I for insert to authenticated with check (%s)', t, writers);
    execute format('create policy "responsável ou gestor edita" on public.%I for update to authenticated using (%s) with check (%s)', t, writers, writers);
  end loop;
  foreach t in array array['customers', 'leads', 'deals'] loop
    execute format('create policy "gestor exclui" on public.%I for delete to authenticated using (%s)', t, managers);
  end loop;
  execute format('create policy "responsável ou gestor exclui" on public.activities for delete to authenticated using (%s)', writers);

  foreach t in array array['pipelines', 'pipeline_stages'] loop
    execute format('create policy "membros leem" on public.%I for select to authenticated using (organization_id in (select private.member_org_ids()))', t);
    execute format('create policy "gestor cria" on public.%I for insert to authenticated with check (%s)', t, managers);
    execute format('create policy "gestor edita" on public.%I for update to authenticated using (%s) with check (%s)', t, managers, managers);
    execute format('create policy "gestor exclui" on public.%I for delete to authenticated using (%s)', t, managers);
  end loop;
end $$;

-- Notas
create policy "membros leem" on public.notes for select to authenticated
  using (organization_id in (select private.member_org_ids()));
create policy "membro cria em seu nome" on public.notes for insert to authenticated
  with check (created_by = (select auth.uid()) and organization_id in (select private.member_org_ids()));
create policy "autor edita" on public.notes for update to authenticated
  using (created_by = (select auth.uid()) and organization_id in (select private.member_org_ids()))
  with check (created_by = (select auth.uid()) and organization_id in (select private.member_org_ids()));
create policy "autor, owner ou admin exclui" on public.notes for delete to authenticated
  using ((created_by = (select auth.uid()) and organization_id in (select private.member_org_ids()))
    or organization_id in (select private.org_ids_with_role('owner', 'admin')));

-- IA: conversas são privadas do usuário, inclusive perante gestores.
create policy "dono da conversa" on public.ai_conversations for all to authenticated
  using (user_id = (select auth.uid()) and organization_id in (select private.member_org_ids()))
  with check (user_id = (select auth.uid()) and organization_id in (select private.member_org_ids()));
create policy "dono da conversa lê" on public.ai_messages for select to authenticated
  using (conversation_id in (select id from public.ai_conversations));
-- Respostas do assistente só podem ser gravadas pelo servidor.
create policy "dono da conversa escreve como usuário" on public.ai_messages for insert to authenticated
  with check (role = 'user' and conversation_id in (select id from public.ai_conversations));

-- Assinatura, consumo e auditoria: leitura restrita; escrita só pelo servidor/gatilhos.
create policy "owner e admin leem" on public.subscriptions for select to authenticated
  using (organization_id in (select private.org_ids_with_role('owner', 'admin')));
create policy "owner e admin leem" on public.usage_records for select to authenticated
  using (organization_id in (select private.org_ids_with_role('owner', 'admin')));
create policy "owner e admin leem" on public.audit_logs for select to authenticated
  using (organization_id in (select private.org_ids_with_role('owner', 'admin')));
