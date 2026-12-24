import type { PostgrestError } from "@supabase/supabase-js"
import type { ActionResult } from "@/types/action"

export const DENIED: ActionResult = { ok: false, message: "Você não tem permissão para esta ação ou o registro não existe mais." }

/** Trecho do nome da restrição do banco → campo do formulário e mensagem. */
type ConstraintMessages = Record<string, [field: string, message: string]>

export const OWNER_CONSTRAINT: ConstraintMessages = { owner_id: ["ownerId", "Esta pessoa não faz mais parte da equipe."] }

export function databaseFailure(error: PostgrestError, constraints: ConstraintMessages = {}): ActionResult {
  if (error.code === "23505" || error.code === "23503") {
    const match = Object.entries(constraints).find(([name]) => error.message.includes(name))
    if (match) {
      const [field, message] = match[1]
      return { ok: false, message: "Revise os campos destacados.", fieldErrors: { [field]: [message] } }
    }
  }
  // PGRST116: nenhuma linha visível ou alterável; 42501: barrado pela RLS.
  if (error.code === "PGRST116" || error.code === "42501") return DENIED
  console.error("database", error.code, error.message)
  return { ok: false, message: "Não foi possível salvar agora. Tente novamente em instantes." }
}
