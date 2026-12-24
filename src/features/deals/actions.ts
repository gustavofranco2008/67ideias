"use server"

import type { PostgrestError } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { requireOrganization } from "@/features/auth/session"
import { can, canEditRecord, resolveOwner, type OrgRole } from "@/lib/permissions"
import { databaseFailure, DENIED, OWNER_CONSTRAINT } from "@/lib/supabase/errors"
import { createClient } from "@/lib/supabase/server"
import { invalidInput } from "@/lib/validations/action"
import type { Database } from "@/types/database"
import type { ActionResult } from "@/types/action"
import { dealSchema, lostReasonSchema, type DealInput } from "./schemas"

type DealUpdate = Database["public"]["Tables"]["deals"]["Update"]

const idSchema = z.uuid()
const CHANGED: ActionResult = { ok: false, message: "Este negócio mudou enquanto a tela estava aberta. Atualize a página e tente de novo." }

const failure = (error: PostgrestError) =>
  databaseFailure(error, { customer_id: ["customerId", "Este cliente não existe mais."], stage_id: ["stageId", "Esta etapa não existe mais."], ...OWNER_CONSTRAINT })

function toRow(input: DealInput, role: OrgRole, userId: string) {
  return {
    title: input.title,
    value: Number(input.value),
    customer_id: input.customerId || null,
    expected_close_date: input.expectedCloseDate || null,
    owner_id: resolveOwner(role, userId, input.ownerId),
  }
}

/** Altera um negócio que o usuário pode editar e que ainda está na situação esperada. */
async function changeDeal(id: string, change: (role: OrgRole, userId: string) => DealUpdate, expected?: "open" | "closed"): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) return DENIED
  const { organization, profile, role } = await requireOrganization()
  const supabase = await createClient()
  const { data: current } = await supabase
    .from("deals").select("owner_id").eq("organization_id", organization.id).eq("id", id).maybeSingle()
  if (!current || !canEditRecord(role, profile.id, current.owner_id)) return DENIED

  let query = supabase.from("deals").update(change(role, profile.id)).eq("organization_id", organization.id).eq("id", id)
  if (expected === "open") query = query.eq("status", "open")
  if (expected === "closed") query = query.neq("status", "open")
  const { data, error } = await query.select("id")
  if (error) return failure(error)
  if (data.length === 0) return expected ? CHANGED : DENIED
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function createDeal(input: unknown): Promise<ActionResult> {
  const parsed = dealSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const { organization, profile, role } = await requireOrganization()
  const supabase = await createClient()
  const { data: stage } = await supabase
    .from("pipeline_stages").select("pipeline_id")
    .eq("organization_id", organization.id).eq("id", parsed.data.stageId).maybeSingle()
  if (!stage) return { ok: false, message: "Revise os campos destacados.", fieldErrors: { stageId: ["Esta etapa não existe mais."] } }

  const { data, error } = await supabase
    .from("deals")
    .insert({
      ...toRow(parsed.data, role, profile.id),
      organization_id: organization.id, pipeline_id: stage.pipeline_id, stage_id: parsed.data.stageId,
    })
    .select("id")
    .single()
  if (error) return failure(error)
  revalidatePath("/", "layout")
  redirect(`/oportunidades/${data.id}`)
}

/** Não altera a etapa: isso é papel de `moveDeal`. */
export async function updateDeal(id: string, input: unknown): Promise<ActionResult> {
  const parsed = dealSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)
  const result = await changeDeal(id, (role, userId) => toRow(parsed.data, role, userId))
  if (!result.ok) return result
  redirect(`/oportunidades/${id}`)
}

export async function moveDeal(id: string, stageId: string): Promise<ActionResult> {
  if (!idSchema.safeParse(stageId).success) return DENIED
  // A FK composta garante que a etapa pertence ao mesmo funil e à mesma empresa.
  const result = await changeDeal(id, () => ({ stage_id: stageId }), "open")
  return result.ok ? { ok: true, message: "Etapa atualizada." } : result
}

export async function winDeal(id: string): Promise<ActionResult> {
  const result = await changeDeal(id, () => ({ status: "won", lost_reason: null }), "open")
  return result.ok ? { ok: true, message: "Negócio marcado como ganho." } : result
}

export async function loseDeal(id: string, reason: string): Promise<ActionResult> {
  const parsed = lostReasonSchema.safeParse(reason)
  if (!parsed.success) return { ok: false, message: "Use até 500 caracteres no motivo." }
  const result = await changeDeal(id, () => ({ status: "lost", lost_reason: parsed.data || null }), "open")
  return result.ok ? { ok: true, message: "Negócio marcado como perdido." } : result
}

export async function reopenDeal(id: string): Promise<ActionResult> {
  const result = await changeDeal(id, () => ({ status: "open", lost_reason: null }), "closed")
  return result.ok ? { ok: true, message: "Negócio reaberto." } : result
}

export async function deleteDeal(id: string): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) return DENIED
  const { organization, role } = await requireOrganization()
  if (!can(role, "records:manage-all")) return DENIED

  const supabase = await createClient()
  const { error } = await supabase
    .from("deals").delete().eq("organization_id", organization.id).eq("id", id).select("id").single()
  if (error) return failure(error)
  revalidatePath("/", "layout")
  redirect("/oportunidades")
}
