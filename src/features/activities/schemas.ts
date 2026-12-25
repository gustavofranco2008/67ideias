import { z } from "zod"
import { optionalId } from "@/lib/validations/fields"
import { ACTIVITY_TYPES } from "./types"

const scheduleInput = z.object({ dueDate: z.string(), dueTime: z.string() })
// Avalia mesmo com outros campos inválidos, para mostrar todos os erros de uma vez.
const when = ({ value }: { value: unknown }) => scheduleInput.safeParse(value).success

/** Campos opcionais trafegam como texto vazio. Data e hora são do Brasil; a action as converte em instante. */
export const activitySchema = z
  .object({
    type: z.enum(ACTIVITY_TYPES),
    title: z.string().trim().min(2, "Descreva a atividade em poucas palavras.").max(200, "Use até 200 caracteres."),
    description: z.string().trim().max(2000, "Use até 2.000 caracteres."),
    dueDate: z.string().refine((value) => value === "" || (z.iso.date().safeParse(value).success && value >= "2000" && value < "2101"), "Informe uma data válida."),
    dueTime: z.string().refine((value) => value === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(value), "Informe uma hora válida."),
    customerId: optionalId("Escolha um cliente da lista."),
    dealId: optionalId("Escolha um negócio da lista."),
    ownerId: optionalId("Escolha um responsável da lista."),
  })
  .refine(({ dueDate, dueTime }) => !dueDate || dueTime !== "", { path: ["dueTime"], error: "Informe também a hora.", when })
  .refine(({ dueDate, dueTime }) => !dueTime || dueDate !== "", { path: ["dueDate"], error: "Informe também a data.", when })

export type ActivityInput = z.infer<typeof activitySchema>

/** De onde o formulário foi aberto, para voltar ao mesmo lugar. */
export const originSchema = z.enum(["lista", "cliente", "negocio"]).catch("lista")
export type ActivityOrigin = z.infer<typeof originSchema>

export function originUrl(origin: ActivityOrigin, links: { customerId?: string | null; dealId?: string | null }) {
  if (origin === "negocio" && links.dealId) return `/oportunidades/${links.dealId}`
  if (origin === "cliente" && links.customerId) return `/clientes/${links.customerId}`
  return "/atividades"
}

export const PAGE_SIZE = 20

/** Parâmetros da URL da lista. Valores inválidos voltam ao padrão em vez de gerar erro. */
export const activityListSchema = z.object({
  busca: z.string().trim().max(100).catch(""),
  status: z.enum(["pendentes", "concluidas"]).catch("pendentes"),
  de: z.enum(["equipe", "mim"]).catch("equipe"),
  pagina: z.coerce.number().int().min(1).max(100_000).catch(1),
})

export type ActivityListParams = z.infer<typeof activityListSchema>

export function activityListUrl({ busca, status, de, pagina }: Partial<ActivityListParams>) {
  const params = new URLSearchParams()
  if (busca) params.set("busca", busca)
  if (status && status !== "pendentes") params.set("status", status)
  if (de && de !== "equipe") params.set("de", de)
  if (pagina && pagina > 1) params.set("pagina", String(pagina))
  const query = params.toString()
  return query ? `/atividades?${query}` : "/atividades"
}
