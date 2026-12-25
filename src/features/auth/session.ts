import "server-only"
import { isAuthSessionMissingError } from "@supabase/supabase-js"
import { redirect } from "next/navigation"
import { cache } from "react"
import { createClient } from "@/lib/supabase/server"

/** Usuário confirmado junto ao Supabase Auth (não confia apenas no cookie). */
export const getUser = cache(async () => {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  // Falha do serviço não é "deslogado": deixa a página de erro oferecer nova tentativa.
  if (error && !isAuthSessionMissingError(error) && (error.status ?? 500) >= 500) throw error
  return data.user
})

export async function requireUser() {
  return (await getUser()) ?? redirect("/login")
}

export const getMembership = cache(async () => {
  const user = await requireUser()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("organization_members")
    .select("role, organization:organizations!inner(id, name), profile:profiles!inner(id, full_name, email)")
    .eq("user_id", user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
})

/** Contexto obrigatório das páginas do painel. O ID da organização nunca vem do navegador. */
export async function requireOrganization() {
  return (await getMembership()) ?? redirect("/criar-empresa")
}

export type SessionContext = Awaited<ReturnType<typeof requireOrganization>>
