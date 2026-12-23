import "server-only"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { getEnv } from "@/lib/env"
import type { Database } from "@/types/database"
import { sessionCookieOptions } from "./cookies"

/** Cliente com a sessão do usuário: toda consulta passa pela RLS. Crie um por requisição. */
export async function createClient() {
  // cookies() vem primeiro: marca a página como dinâmica antes de exigir as variáveis de ambiente.
  const cookieStore = await cookies()
  const env = getEnv()

  return createServerClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: sessionCookieOptions(env.NEXT_PUBLIC_SITE_URL),
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Server Components não podem gravar cookies; src/proxy.ts já renova a sessão.
        }
      },
    },
  })
}
