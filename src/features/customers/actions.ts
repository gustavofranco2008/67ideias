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
import type { ActionResult } from "@/types/action"
import { customerSchema, noteSchema, type CustomerInput } from "./schemas"

const idSchema = z.uuid()
const failure = (error: PostgrestError) =>
  databaseFailure(error, { document: ["document", "Já existe um cliente com este documento."], ...OWNER_CONSTRAINT })

function toRow(input: CustomerInput, role: OrgRole, userId: string) {
  return {
    type: input.type,
    name: input.name,
    document: input.document || null,
    email: input.email || null,
    phone: input.phone || null,
    status: input.status,
    owner_id: resolveOwner(role, userId, input.ownerId),
  }
}

export async function createCustomer(input: unknown): Promise<ActionResult> {
  const parsed = customerSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const { organization, profile, role } = await requireOrganization()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("customers")
    .insert({ ...toRow(parsed.data, role, profile.id), organization_id: organization.id })
    .select("id")
    .single()
  if (error) return failure(error)
  revalidatePath("/", "layout")
  redirect(`/clientes/${data.id}`)
}

export async function updateCustomer(id: string, input: unknown): Promise<ActionResult> {
  const parsed = customerSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)
  if (!idSchema.safeParse(id).success) return DENIED

  const { organization, profile, role } = await requireOrganization()
  const supabase = await createClient()
  const { data: current } = await supabase
    .from("customers").select("owner_id").eq("organization_id", organization.id).eq("id", id).maybeSingle()
  if (!current || !canEditRecord(role, profile.id, current.owner_id)) return DENIED

  const { error } = await supabase
    .from("customers")
    .update(toRow(parsed.data, role, profile.id))
    .eq("organization_id", organization.id)
    .eq("id", id)
    .select("id")
    .single()
  if (error) return failure(error)
  revalidatePath("/", "layout")
  redirect(`/clientes/${id}`)
}

export async function deleteCustomer(id: string): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) return DENIED
  const { organization, role } = await requireOrganization()
  if (!can(role, "records:manage-all")) return DENIED

  const supabase = await createClient()
  const { error } = await supabase
    .from("customers").delete().eq("organization_id", organization.id).eq("id", id).select("id").single()
  if (error) return failure(error)
  revalidatePath("/", "layout")
  redirect("/clientes")
}

export async function addCustomerNote(customerId: string, input: unknown): Promise<ActionResult> {
  const parsed = noteSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)
  if (!idSchema.safeParse(customerId).success) return DENIED

  const { organization } = await requireOrganization()
  const supabase = await createClient()
  const { error } = await supabase
    .from("notes").insert({ organization_id: organization.id, customer_id: customerId, content: parsed.data.content })
  // A FK composta barra cliente excluído ou de outra empresa.
  if (error?.code === "23503") return DENIED
  if (error) return failure(error)
  revalidatePath(`/clientes/${customerId}`)
  return { ok: true, message: "Nota adicionada." }
}

export async function deleteNote(id: string): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) return DENIED
  const { organization } = await requireOrganization()
  const supabase = await createClient()
  // A RLS decide: autor, proprietário ou administrador.
  const { data, error } = await supabase
    .from("notes").delete().eq("organization_id", organization.id).eq("id", id).select("customer_id").single()
  if (error) return failure(error)
  if (data.customer_id) revalidatePath(`/clientes/${data.customer_id}`)
  return { ok: true, message: "Nota excluída." }
}
