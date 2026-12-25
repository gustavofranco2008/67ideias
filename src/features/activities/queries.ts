import "server-only"
import { cache } from "react"
import { z } from "zod"
import { requireOrganization } from "@/features/auth/session"
import { containsPattern } from "@/lib/supabase/filters"
import { createClient } from "@/lib/supabase/server"
import { PAGE_SIZE, type ActivityListParams } from "./schemas"

const SUMMARY = "id, type, title, description, due_at, completed_at, owner_id, customer:customers(id, name), deal:deals(id, title), owner:organization_members(profile:profiles(full_name))"

export async function getRecentActivities(organizationId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("activities")
    .select("id, type, title, created_at, completed_at")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .limit(6)
  if (error) throw error
  return data
}

export async function listActivities({ busca, status, de, pagina }: ActivityListParams) {
  const { organization, profile } = await requireOrganization()
  const supabase = await createClient()
  let query = supabase.from("activities").select(SUMMARY, { count: "exact" }).eq("organization_id", organization.id)
  if (de === "mim") query = query.eq("owner_id", profile.id)
  if (busca) query = query.or(`title.ilike.${containsPattern(busca)}`)
  query = status === "pendentes"
    ? query.is("completed_at", null).order("due_at", { nullsFirst: false })
    : query.not("completed_at", "is", null).order("completed_at", { ascending: false })

  const from = (pagina - 1) * PAGE_SIZE
  const { data, count, error } = await query.order("id").range(from, from + PAGE_SIZE - 1)
  // PGRST103: página além do fim (ex.: link antigo). Não é falha.
  if (error && error.code !== "PGRST103") throw error
  return { activities: data ?? [], total: count ?? 0 }
}

export const RELATED_LIMIT = 10

/** Atividades de um cliente ou negócio: pendentes por prazo e, depois, as concluídas mais recentes. */
export async function getRelatedActivities(column: "customer_id" | "deal_id", id: string) {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, count, error } = await supabase
    .from("activities")
    .select(SUMMARY, { count: "exact" })
    .eq("organization_id", organization.id)
    .eq(column, id)
    .order("completed_at", { ascending: false, nullsFirst: true })
    .order("due_at", { nullsFirst: false })
    .limit(RELATED_LIMIT)
  if (error) throw error
  return { activities: data, total: count ?? 0 }
}

export const getActivity = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("activities").select(SUMMARY).eq("organization_id", organization.id).eq("id", id).maybeSingle()
  if (error) throw error
  return data
})
