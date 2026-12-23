"use server"

import { redirect } from "next/navigation"
import { getEnv } from "@/lib/env"
import { createClient } from "@/lib/supabase/server"
import { invalidInput } from "@/lib/validations/action"
import type { ActionResult } from "@/types/action"
import { authErrorMessage } from "./errors"
import {
  createOrganizationSchema, newPasswordSchema, requestResetSchema, signInSchema, signUpSchema,
} from "./schemas"

const confirmUrl = (type: "email" | "recovery") => `${getEnv().NEXT_PUBLIC_SITE_URL}/auth/confirm?type=${type}`

export async function signIn(input: unknown): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error?.code === "email_not_confirmed") {
    // Só ocorre com a senha correta, portanto não revela a existência da conta.
    const { error: resendError } = await supabase.auth.resend({
      type: "signup", email: parsed.data.email, options: { emailRedirectTo: confirmUrl("email") },
    })
    return { ok: false, message: authErrorMessage(resendError ? resendError.code : error.code) }
  }
  if (error) return { ok: false, message: authErrorMessage(error.code) }
  redirect("/dashboard")
}

export async function signUp(input: unknown): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const { email, password, fullName, companyName } = parsed.data
  const supabase = await createClient()
  // O gatilho on_auth_user_created cria perfil, organização e vínculo de owner na mesma transação.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: confirmUrl("email"), data: { full_name: fullName, company_name: companyName } },
  })
  // E-mail já cadastrado recebe a mesma resposta de sucesso, para não revelar quem tem conta.
  if (error && error.code !== "user_already_exists") return { ok: false, message: authErrorMessage(error.code) }
  if (data.session) redirect("/dashboard")
  return { ok: true, message: `Enviamos um link de confirmação para ${email}. Abra-o para acessar sua empresa.` }
}

export async function requestPasswordReset(input: unknown): Promise<ActionResult> {
  const parsed = requestResetSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: confirmUrl("recovery") })
  if (error) return { ok: false, message: authErrorMessage(error.code) }
  return { ok: true, message: `Se houver uma conta com ${parsed.data.email}, você receberá um link para criar uma nova senha.` }
}

export async function updatePassword(input: unknown): Promise<ActionResult> {
  const parsed = newPasswordSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) return { ok: false, message: authErrorMessage(error.code) }
  // Encerra sessões em outros aparelhos: quem recupera a senha pode ter tido a conta comprometida.
  await supabase.auth.signOut({ scope: "others" })
  redirect("/dashboard")
}

export async function createOrganization(input: unknown): Promise<ActionResult> {
  const parsed = createOrganizationSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.rpc("create_organization", { p_name: parsed.data.name })
  // 23505: o usuário já tem organização; basta seguir para o painel.
  if (error && error.code !== "23505") {
    return { ok: false, message: "Não foi possível criar a empresa agora. Tente novamente em instantes." }
  }
  redirect("/dashboard")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut({ scope: "local" })
  redirect("/login")
}
