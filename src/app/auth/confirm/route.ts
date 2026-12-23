import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"

const typeSchema = z.enum(["email", "recovery"])

/**
 * Destino dos links de e-mail. Aceita os modelos deste projeto (token_hash, funcionam em qualquer
 * navegador) e os modelos padrão do Supabase (code, exigem o mesmo navegador do pedido).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const type = typeSchema.safeParse(params.get("type"))
  const tokenHash = params.get("token_hash")
  const code = params.get("code")
  let confirmed = false

  if (type.success && (tokenHash || code)) {
    const supabase = await createClient()
    const { error } = tokenHash
      ? await supabase.auth.verifyOtp({ type: type.data, token_hash: tokenHash })
      : await supabase.auth.exchangeCodeForSession(code!)
    confirmed = !error
  }
  // Destinos fixos: nenhum parâmetro da URL define para onde o usuário vai.
  if (!confirmed) redirect("/login?erro=link")
  redirect(type.data === "recovery" ? "/redefinir-senha" : "/dashboard")
}
