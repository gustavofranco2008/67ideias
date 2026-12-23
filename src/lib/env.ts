import { z } from "zod"

const schema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
})

/** Lida sob demanda, para que o build não dependa das variáveis do ambiente de execução. */
export function getEnv() {
  // Referências literais: o Next.js só substitui NEXT_PUBLIC_* escritas por extenso.
  const result = schema.safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  })
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join(".")).join(", ")
    throw new Error(`Variáveis de ambiente ausentes ou inválidas: ${names}. Consulte .env.example e o README.`)
  }
  return result.data
}
