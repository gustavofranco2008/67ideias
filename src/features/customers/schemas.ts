import { z } from "zod"
import { isValidCnpj, isValidCpf, normalizeDocument } from "@/lib/validations/document"
import { emailField } from "@/lib/validations/fields"
import { isValidPhone, normalizePhone } from "@/lib/validations/phone"

const documentRuleInput = z.object({ type: z.enum(["company", "person"]), document: z.string() })

/** Campos opcionais trafegam como texto vazio, como nos formulários; a action os converte em null. */
export const customerSchema = z
  .object({
    type: z.enum(["company", "person"]),
    name: z.string().trim().min(2, "Informe o nome do cliente.").max(200, "Use até 200 caracteres."),
    document: z.string().transform(normalizeDocument),
    email: z.string().trim().toLowerCase().refine((value) => value === "" || emailField.safeParse(value).success, "Informe um e-mail válido."),
    phone: z
      .string()
      .transform(normalizePhone)
      .refine((value) => value === "" || isValidPhone(value), "Informe o telefone com DDD."),
    status: z.enum(["active", "inactive"]),
    ownerId: z.string().refine((value) => value === "" || z.uuid().safeParse(value).success, "Escolha um responsável da lista."),
  })
  .refine(({ type, document }) => document === "" || (type === "company" ? isValidCnpj(document) : isValidCpf(document)), {
    path: ["document"],
    error: ({ input }) => `Este ${(input as { type: string }).type === "company" ? "CNPJ" : "CPF"} não é válido. Confira os números.`,
    // Avalia mesmo com outros campos inválidos, para mostrar todos os erros de uma vez.
    when: ({ value }) => documentRuleInput.safeParse(value).success,
  })

export type CustomerInput = z.infer<typeof customerSchema>

export const noteSchema = z.object({
  content: z.string().trim().min(1, "Escreva a nota.").max(10_000, "Use até 10.000 caracteres."),
})

export const PAGE_SIZE = 20

/** Parâmetros da URL da lista. Valores inválidos voltam ao padrão em vez de gerar erro. */
export const customerListSchema = z.object({
  busca: z.string().trim().max(100).catch(""),
  status: z.enum(["todos", "ativos", "inativos"]).catch("todos"),
  pagina: z.coerce.number().int().min(1).max(100_000).catch(1),
})

export type CustomerListParams = z.infer<typeof customerListSchema>
