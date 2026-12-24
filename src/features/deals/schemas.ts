import { z } from "zod"
import { parseMoney } from "@/lib/validations/money"

const optionalId = (message: string) => z.string().refine((value) => value === "" || z.uuid().safeParse(value).success, message)

/** Como nos formulários, campos opcionais trafegam como texto vazio; o valor sai normalizado ("1234.56"). */
export const dealSchema = z.object({
  title: z.string().trim().min(2, "Informe o título do negócio.").max(200, "Use até 200 caracteres."),
  value: z.string().transform((text, context) => {
    const parsed = parseMoney(text.trim() || "0")
    if (parsed !== null) return parsed
    context.addIssue({ code: "custom", message: "Informe um valor como 1.500,00." })
    return z.NEVER
  }),
  customerId: optionalId("Escolha um cliente da lista."),
  stageId: z.uuid("Escolha uma etapa."),
  ownerId: optionalId("Escolha um responsável da lista."),
  expectedCloseDate: z.string().refine((value) => value === "" || z.iso.date().safeParse(value).success, "Informe uma data válida."),
})

export type DealInput = z.infer<typeof dealSchema>

export const lostReasonSchema = z.string().trim().max(500)

export const PAGE_SIZE = 20

/** Parâmetros da URL da lista. Valores inválidos voltam ao padrão em vez de gerar erro. */
export const dealListSchema = z.object({
  busca: z.string().trim().max(100).catch(""),
  status: z.enum(["abertos", "ganhos", "perdidos", "todos"]).catch("abertos"),
  pagina: z.coerce.number().int().min(1).max(100_000).catch(1),
})

export type DealListParams = z.infer<typeof dealListSchema>

export function dealListUrl({ busca, status, pagina }: Partial<DealListParams>) {
  const params = new URLSearchParams()
  if (busca) params.set("busca", busca)
  if (status && status !== "abertos") params.set("status", status)
  if (pagina && pagina > 1) params.set("pagina", String(pagina))
  const query = params.toString()
  return query ? `/oportunidades?${query}` : "/oportunidades"
}
