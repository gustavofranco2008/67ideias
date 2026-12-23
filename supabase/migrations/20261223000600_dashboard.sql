-- Indicadores calculados no banco (sem limite de linhas da API) e sob a RLS de quem consulta.

create function public.dashboard_metrics(p_organization_id uuid)
returns table (
  customers_count bigint, open_deals_count bigint, open_deals_value numeric,
  won_month_count bigint, won_month_value numeric, lost_month_count bigint
) language sql stable security invoker set search_path = '' as $$
  with period as (
    select date_trunc('month', now() at time zone o.timezone) at time zone o.timezone as month_start
    from public.organizations o where o.id = p_organization_id
  ), d as (
    select deals.status, deals.value, deals.closed_at >= (select month_start from period) as this_month
    from public.deals where deals.organization_id = p_organization_id
  )
  select
    (select count(*) from public.customers c where c.organization_id = p_organization_id and c.status = 'active'),
    count(*) filter (where status = 'open'),
    coalesce(sum(value) filter (where status = 'open'), 0),
    count(*) filter (where status = 'won' and this_month),
    coalesce(sum(value) filter (where status = 'won' and this_month), 0),
    count(*) filter (where status = 'lost' and this_month)
  from d;
$$;

create function public.dashboard_monthly_sales(p_organization_id uuid)
returns table (month date, won_value numeric, won_count bigint)
language sql stable security invoker set search_path = '' as $$
  select m::date, coalesce(sum(d.value), 0), count(d.id)
  from public.organizations o
  cross join lateral generate_series(
    date_trunc('month', now() at time zone o.timezone) - interval '5 months',
    date_trunc('month', now() at time zone o.timezone), interval '1 month') as m
  left join public.deals d on d.organization_id = o.id and d.status = 'won'
    and d.closed_at >= m at time zone o.timezone
    and d.closed_at < (m + interval '1 month') at time zone o.timezone
  where o.id = p_organization_id
  group by m order by m;
$$;

revoke execute on function public.dashboard_metrics(uuid), public.dashboard_monthly_sales(uuid) from public, anon;
grant execute on function public.dashboard_metrics(uuid), public.dashboard_monthly_sales(uuid) to authenticated;
