import { describe, expect, it } from "vitest"
import { customerListSchema, customerSchema } from "@/features/customers/schemas"
import { customerListUrl, customerSearchFilter } from "@/features/customers/search"
import { canEditRecord } from "@/lib/permissions"
import { containsPattern } from "@/lib/supabase/filters"
import { formatDocument, formatPhone } from "@/lib/utils/format"
import { isValidCnpj, isValidCpf } from "@/lib/validations/document"

const base = { type: "company", name: "Aurora", document: "", email: "", phone: "", status: "active", ownerId: "" }

describe("CPF e CNPJ", () => {
  it("aceita documentos com dígitos corretos, inclusive o CNPJ alfanumérico oficial", () => {
    expect(isValidCpf("52998224725")).toBe(true)
    expect(isValidCnpj("11222333000181")).toBe(true)
    expect(isValidCnpj("12ABC34501DE35")).toBe(true)
  })
  it.each(["52998224724", "11111111111", "5299822472", ""])("rejeita CPF %s", (v) => expect(isValidCpf(v)).toBe(false))
  it.each(["11222333000180", "00000000000000", "12ABC34501DE34", "12ABC34501DEAB"])("rejeita CNPJ %s", (v) => expect(isValidCnpj(v)).toBe(false))
  it("formata para exibição", () => {
    expect(formatDocument("52998224725")).toBe("529.982.247-25")
    expect(formatDocument("12ABC34501DE35")).toBe("12.ABC.345/01DE-35")
    expect(formatPhone("11987654321")).toBe("(11) 98765-4321")
    expect(formatPhone("1133334444")).toBe("(11) 3333-4444")
  })
})

describe("cadastro de cliente", () => {
  it("exige só o nome", () => expect(customerSchema.safeParse(base).success).toBe(true))
  it("normaliza pontuação, prefixo do país e caixa", () => {
    expect(customerSchema.parse({ ...base, document: "12.abc.345/01de-35", phone: "+55 (11) 98765-4321", email: " A@Example.com " }))
      .toMatchObject({ document: "12ABC34501DE35", phone: "11987654321", email: "a@example.com" })
  })
  it("o resultado validado continua válido (o servidor valida de novo)", () => {
    const once = customerSchema.parse({ ...base, document: "11.222.333/0001-81", phone: "(55) 99999-8888" })
    expect(customerSchema.parse(once)).toEqual(once)
  })
  it.each([
    ["CPF em empresa", { document: "529.982.247-25" }, "document"],
    ["CNPJ em pessoa", { type: "person", document: "11.222.333/0001-81" }, "document"],
    ["telefone sem DDD", { phone: "98765-4321" }, "phone"],
    ["e-mail inválido", { email: "ana@" }, "email"],
    ["nome em branco", { name: "  " }, "name"],
    ["responsável forjado", { ownerId: "x" }, "ownerId"],
  ])("rejeita %s", (_, change, field) => {
    expect(customerSchema.safeParse({ ...base, ...change }).error?.issues[0]?.path).toEqual([field])
  })
})

it("mostra o erro do documento junto com os demais, e não falha com tipo forjado", () => {
  const issues = customerSchema.safeParse({ ...base, name: "", document: "11.222.333/0001-80", phone: "1" }).error?.issues
  expect(issues?.map((issue) => issue.path[0])).toEqual(["name", "phone", "document"])
  expect(customerSchema.safeParse({ ...base, type: "x", document: 5 }).success).toBe(false)
})

describe("busca", () => {
  it("neutraliza curingas e aspas, sem permitir injetar filtros", () => {
    expect(containsPattern("50%_x")).toBe('"%50\\\\%\\\\_x%"')
    expect(containsPattern('a",id.neq.0')).toBe('"%a\\",id.neq.0%"')
  })
  it("compara documento e telefone sem pontuação", () => {
    const filter = customerSearchFilter("11.222.333/0001-81")
    expect(filter).toContain('document.ilike."%11222333000181%"')
    expect(customerSearchFilter("Aurora")).not.toContain("document")
  })
  it("parâmetros inválidos voltam ao padrão", () => {
    expect(customerListSchema.parse({ pagina: "-3", status: "x", busca: ["a"] })).toEqual({ busca: "", status: "todos", pagina: 1 })
  })
  it("monta URLs limpas", () => {
    expect(customerListUrl({ busca: "a&b", status: "ativos", pagina: 2 })).toBe("/clientes?busca=a%26b&status=ativos&pagina=2")
    expect(customerListUrl({ status: "todos", pagina: 1 })).toBe("/clientes")
  })
})

it("vendedor edita só os próprios registros", () => {
  expect(canEditRecord("seller", "a", "a")).toBe(true)
  expect(canEditRecord("seller", "a", "b")).toBe(false)
  expect(canEditRecord("seller", "a", null)).toBe(false)
  expect(canEditRecord("manager", "a", "b")).toBe(true)
})
