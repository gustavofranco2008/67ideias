import "server-only"
import { cache } from "react"
import { z } from "zod"
import { requireOrganization } from "@/features/auth/session"
import { containsPattern } from "@/lib/supabase/filters"
import { API_ROW_LIMIT } from "@/lib/supabase/limits"
import { createClient } from "@/lib/supabase/server"
import { PAGE_SIZE, type DealListParams } from "./schemas"

const STATUS_VALUES = { abertos: "open", ganhos: "won", perdidos: "lost" } as const
const SUMMARY = "id, title, value, status, stage_id, owner_id, expected_close_date, customer:customers(id, name), stage:pipeline_stages(name)"

/** Etapas do funil padrão, em ordem. */
export const getStages = cache(async () => {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("pipeline_stages")
    .select("id, name, pipeline_id, pipeline:pipelines!inner(is_default)")
    .eq("organization_id", organization.id)
    .eq("pipeline.is_default", true)
    .order("position")
  if (error) throw error
  return data
})

export async function getOpenDeals() {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, count, error } = await supabase
    .from("deals")
    .select(SUMMARY, { count: "exact" })
    .eq("organization_id", organization.id)
    .eq("status", "open")
    .order("expected_close_date", { nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(API_ROW_LIMIT)
  if (error) throw error
  return { deals: data, total: count ?? 0 }
}

export async function listDeals({ busca, status, pagina }: DealListParams) {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  let query = supabase.from("deals").select(SUMMARY, { count: "exact" }).eq("organization_id", organization.id)
  if (status !== "todos") query = query.eq("status", STATUS_VALUES[status])
  if (busca) query = query.or(`title.ilike.${containsPattern(busca)}`)

  const from = (pagina - 1) * PAGE_SIZE
  const { data, count, error } = await query
    .order("created_at", { ascending: false }).order("id").range(from, from + PAGE_SIZE - 1)
  // PGRST103: página além do fim (ex.: link antigo). Não é falha.
  if (error && error.code !== "PGRST103") throw error
  return { deals: data ?? [], total: count ?? 0 }
}

export const CUSTOMER_DEALS_LIMIT = 20

export async function getCustomerDeals(customerId: string) {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, count, error } = await supabase
    .from("deals")
    .select(SUMMARY, { count: "exact" })
    .eq("organization_id", organization.id)
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false })
    .limit(CUSTOMER_DEALS_LIMIT)
  if (error) throw error
  return { deals: data, total: count ?? 0 }
}

export const getDeal = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("deals")
    .select(`${SUMMARY}, lost_reason, closed_at, created_at, owner:organization_members(profile:profiles(full_name))`)
    .eq("organization_id", organization.id)
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  return data
})

/** Negócios abertos para formulários, sempre incluindo o que já está selecionado. */
export async function getDealOptions(selected?: { id: string; title: string } | null) {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, count, error } = await supabase
    .from("deals")
    .select("id, title", { count: "exact" })
    .eq("organization_id", organization.id)
    .eq("status", "open")
    .order("title")
    .limit(API_ROW_LIMIT)
  if (error) throw error
  const deals = selected && !data.some(({ id }) => id === selected.id) ? [selected, ...data] : data
  return {
    options: deals.map(({ id, title }) => ({ value: id, label: title })),
    truncated: (count ?? 0) > data.length,
  }
}

export async function getDashboardMetrics(organizationId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("dashboard_metrics", { p_organization_id: organizationId }).single()
  if (error) throw error
  return data
}

export async function getMonthlySales(organizationId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("dashboard_monthly_sales", { p_organization_id: organizationId })
  if (error) throw error
  return data
}
