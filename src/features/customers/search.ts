import { containsPattern } from "@/lib/supabase/filters"
import type { CustomerListParams } from "./schemas"

/** Busca por nome e e-mail; documento e telefone são comparados sem pontuação, como estão gravados. */
export function customerSearchFilter(text: string) {
  const filters = [`name.ilike.${containsPattern(text)}`, `email.ilike.${containsPattern(text)}`]
  const compact = text.replace(/[^0-9a-z]/gi, "").toUpperCase()
  if (/\d{3}/.test(compact)) {
    filters.push(`document.ilike.${containsPattern(compact)}`)
    const digits = text.replace(/\D/g, "")
    if (digits === compact) filters.push(`phone.ilike.${containsPattern(digits)}`)
  }
  return filters.join(",")
}

export function customerListUrl({ busca, status, pagina }: Partial<CustomerListParams>) {
  const params = new URLSearchParams()
  if (busca) params.set("busca", busca)
  if (status && status !== "todos") params.set("status", status)
  if (pagina && pagina > 1) params.set("pagina", String(pagina))
  const query = params.toString()
  return query ? `/clientes?${query}` : "/clientes"
}
