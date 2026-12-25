"use server"

import type { PostgrestError } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { requireOrganization } from "@/features/auth/session"
import { canEditRecord, resolveOwner } from "@/lib/permissions"
import { databaseFailure, DENIED, OWNER_CONSTRAINT } from "@/lib/supabase/errors"
import { createClient } from "@/lib/supabase/server"
import { localToIso } from "@/lib/utils/datetime"
import { invalidInput } from "@/lib/validations/action"
import type { ActionResult } from "@/types/action"
import { activitySchema, originSchema, originUrl, type ActivityInput } from "./schemas"

const idSchema = z.uuid()

const failure = (error: PostgrestError) =>
  databaseFailure(error, { customer_id: ["customerId", "Este cliente não existe mais."], deal_id: ["dealId", "Este negócio não existe mais."], ...OWNER_CONSTRAINT })

const invalidDeal = (message: string): ActionResult => ({ ok: false, message: "Revise os campos destacados.", fieldErrors: { dealId: [message] } })

/** O cliente do negócio prevalece: é preenchido quando falta e não pode ser contrariado. */
async function resolveCustomer({ customerId, dealId }: ActivityInput, organizationId: string) {
  if (!dealId) return { customerId: customerId || null }
  const supabase = await createClient()
  const { data: deal } = await supabase
    .from("deals").select("customer_id").eq("organization_id", organizationId).eq("id", dealId).maybeSingle()
  if (!deal) return { problem: invalidDeal("Este negócio não existe mais.") }
  if (customerId && deal.customer_id && deal.customer_id !== customerId) {
    return { problem: invalidDeal("Este negócio é de outro cliente.") }
  }
  return { customerId: customerId || deal.customer_id }
}

/** Cria a atividade ou, com `id`, altera uma existente. */
async function saveActivity(id: string | null, origin: unknown, input: unknown): Promise<ActionResult> {
  const parsed = activitySchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)
  const { organization, profile, role } = await requireOrganization()
  const supabase = await createClient()

  if (id !== null && !(await canEdit(id))) return DENIED
  const { customerId, problem } = await resolveCustomer(parsed.data, organization.id)
  if (problem) return problem

  const { type, title, description, dueDate, dueTime, dealId, ownerId } = parsed.data
  const row = {
    type, title,
    description: description || null,
    due_at: dueDate ? localToIso(dueDate, dueTime) : null,
    customer_id: customerId ?? null,
    deal_id: dealId || null,
    owner_id: resolveOwner(role, profile.id, ownerId),
  }
  const { error } = id === null
    ? await supabase.from("activities").insert({ ...row, organization_id: organization.id }).select("id").single()
    : await supabase.from("activities").update(row).eq("organization_id", organization.id).eq("id", id).select("id").single()
  if (error) return failure(error)
  revalidatePath("/", "layout")
  redirect(originUrl(originSchema.parse(origin), { customerId: row.customer_id, dealId: row.deal_id }))
}

async function canEdit(id: string) {
  if (!idSchema.safeParse(id).success) return false
  const { organization, profile, role } = await requireOrganization()
  const supabase = await createClient()
  const { data } = await supabase
    .from("activities").select("owner_id").eq("organization_id", organization.id).eq("id", id).maybeSingle()
  return data !== null && canEditRecord(role, profile.id, data.owner_id)
}

export async function createActivity(origin: string, input: unknown): Promise<ActionResult> {
  return saveActivity(null, origin, input)
}

export async function updateActivity(id: string, origin: string, input: unknown): Promise<ActionResult> {
  return saveActivity(String(id), origin, input)
}

export async function setActivityDone(id: string, done: boolean): Promise<ActionResult> {
  if (!(await canEdit(id))) return DENIED
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const update = supabase
    .from("activities")
    .update({ completed_at: done === true ? new Date().toISOString() : null })
    .eq("organization_id", organization.id)
    .eq("id", id)
  // Concluir de novo não muda o horário da primeira conclusão.
  const { error } = await (done === true ? update.is("completed_at", null) : update)
  if (error) return failure(error)
  revalidatePath("/", "layout")
  return { ok: true, message: done === true ? "Atividade concluída." : "Atividade reaberta." }
}

export async function deleteActivity(id: string, origin: string): Promise<ActionResult> {
  if (!(await canEdit(id))) return DENIED
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("activities").delete().eq("organization_id", organization.id).eq("id", id).select("customer_id, deal_id").single()
  if (error) return failure(error)
  revalidatePath("/", "layout")
  redirect(originUrl(originSchema.parse(origin), { customerId: data.customer_id, dealId: data.deal_id }))
}
