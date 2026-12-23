"use server"

import { revalidatePath } from "next/cache"
import { requireOrganization } from "@/features/auth/session"
import { can } from "@/lib/permissions"
import { createClient } from "@/lib/supabase/server"
import { invalidInput } from "@/lib/validations/action"
import type { ActionResult } from "@/types/action"
import { organizationSchema, profileSchema } from "./schemas"

const FAILED: ActionResult = { ok: false, message: "Não foi possível salvar agora. Tente novamente em instantes." }

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const { profile } = await requireOrganization()
  const supabase = await createClient()
  // select().single(): a RLS filtra em silêncio; nenhuma linha alterada precisa virar erro.
  const { error } = await supabase
    .from("profiles").update({ full_name: parsed.data.fullName }).eq("id", profile.id).select("id").single()
  if (error) return FAILED
  revalidatePath("/", "layout")
  return { ok: true, message: "Seu nome foi atualizado." }
}

export async function updateOrganization(input: unknown): Promise<ActionResult> {
  const parsed = organizationSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const { organization, role } = await requireOrganization()
  if (!can(role, "organization:update")) return { ok: false, message: "Você não tem permissão para alterar a empresa." }
  const supabase = await createClient()
  const { error } = await supabase
    .from("organizations").update({ name: parsed.data.name }).eq("id", organization.id).select("id").single()
  if (error) return FAILED
  revalidatePath("/", "layout")
  return { ok: true, message: "O nome da empresa foi atualizado." }
}
