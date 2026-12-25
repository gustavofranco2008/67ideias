import "server-only"
import { cache } from "react"
import { z } from "zod"
import { requireOrganization } from "@/features/auth/session"
import { API_ROW_LIMIT } from "@/lib/supabase/limits"
import { createClient } from "@/lib/supabase/server"
import { PAGE_SIZE, type CustomerListParams } from "./schemas"
import { customerSearchFilter } from "./search"

export async function listCustomers({ busca, status, pagina }: CustomerListParams) {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  let query = supabase
    .from("customers")
    .select("id, name, type, document, email, phone, status, owner:organization_members(profile:profiles(full_name))", { count: "exact" })
    .eq("organization_id", organization.id)
  if (status !== "todos") query = query.eq("status", status === "ativos" ? "active" : "inactive")
  if (busca) query = query.or(customerSearchFilter(busca))

  const from = (pagina - 1) * PAGE_SIZE
  const { data, count, error } = await query.order("name").order("id").range(from, from + PAGE_SIZE - 1)
  // PGRST103: página além do fim (ex.: link antigo). Não é falha.
  if (error && error.code !== "PGRST103") throw error
  return { customers: data ?? [], total: count ?? 0 }
}

export const getCustomer = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("customers")
    .select("id, name, type, document, email, phone, status, owner_id, created_at, owner:organization_members(profile:profiles(full_name))")
    .eq("organization_id", organization.id)
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  return data
})

export const NOTES_LIMIT = 50

export async function getCustomerNotes(customerId: string) {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, count, error } = await supabase
    .from("notes")
    .select("id, content, created_at, created_by, author:profiles(full_name)", { count: "exact" })
    .eq("organization_id", organization.id)
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false })
    .limit(NOTES_LIMIT)
  if (error) throw error
  return { notes: data, total: count ?? 0 }
}

/** Clientes ativos para formulários, sempre incluindo o que já está selecionado. */
export async function getCustomerOptions(selected?: { id: string; name: string } | null) {
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, count, error } = await supabase
    .from("customers")
    .select("id, name", { count: "exact" })
    .eq("organization_id", organization.id)
    .eq("status", "active")
    .order("name")
    .limit(API_ROW_LIMIT)
  if (error) throw error
  const customers = selected && !data.some(({ id }) => id === selected.id) ? [selected, ...data] : data
  return {
    options: customers.map(({ id, name }) => ({ value: id, label: name })),
    truncated: (count ?? 0) > data.length,
  }
}
