import { describe, expect, it } from "vitest"
import { buildBoard } from "@/features/deals/board"
import { dealListSchema, dealListUrl, dealSchema } from "@/features/deals/schemas"
import { resolveOwner } from "@/lib/permissions"
import { databaseFailure, OWNER_CONSTRAINT } from "@/lib/supabase/errors"
import { formatDate, formatDecimal, todayIso } from "@/lib/utils/format"
import { parseMoney, sumMoney } from "@/lib/validations/money"

const id = "7d0e5b1c-3b0a-4c58-9f43-2f6a1f0f9a11"
const base = { title: "Contrato", value: "1.500,00", customerId: "", stageId: id, ownerId: "", expectedCloseDate: "" }

describe("valores em reais", () => {
  it.each([
    ["1.234,56", "1234.56"], ["1234,5", "1234.50"], ["R$ 1.500", "1500.00"], ["1.500", "1500.00"], ["1500", "1500.00"],
    ["0,99", "0.99"], ["007", "7.00"], ["1234.56", "1234.56"], ["1.234.567,89", "1234567.89"], ["999999999999,99", "999999999999.99"],
  ])("lê %s", (text, expected) => expect(parseMoney(text)).toBe(expected))
  it.each(["-5", "abc", "1,234.56", "1.23,4", "1,999", "1e5", "1234567890123", ","])("rejeita %s", (text) => expect(parseMoney(text)).toBeNull())
  it("soma sem erro de ponto flutuante", () => expect(sumMoney([0.1, 0.2, 1000.1])).toBe(1000.4))
  it("o valor exibido no formulário volta igual", () => expect(parseMoney(formatDecimal(1234567.8))).toBe("1234567.80"))
})

describe("cadastro de negócio", () => {
  it("o resultado validado continua igual quando o servidor valida de novo", () => {
    const once = dealSchema.parse(base)
    expect(once.value).toBe("1500.00")
    expect(dealSchema.parse(once)).toEqual(once)
  })
  it("valor vazio é zero", () => expect(dealSchema.parse({ ...base, value: " " }).value).toBe("0.00"))
  it.each([
    ["título vazio", { title: " " }, "title"], ["valor inválido", { value: "dez" }, "value"], ["cliente forjado", { customerId: "x" }, "customerId"],
    ["etapa ausente", { stageId: "" }, "stageId"], ["data impossível", { expectedCloseDate: "2026-02-30" }, "expectedCloseDate"],
  ])("rejeita %s", (_, change, field) => {
    expect(dealSchema.safeParse({ ...base, ...change }).error?.issues[0]?.path).toEqual([field])
  })
})

it("monta o funil com totais e etapas vizinhas", () => {
  const stages = [{ id: "a", name: "A" }, { id: "b", name: "B" }]
  const board = buildBoard(stages, [{ stage_id: "b", value: 0.1 }, { stage_id: "b", value: 0.2 }])
  expect(board.map(({ total, deals }) => [total, deals.length])).toEqual([[0, 0], [0.3, 2]])
  expect(board[0]).toMatchObject({ previous: undefined, next: stages[1] })
  expect(board[1]).toMatchObject({ previous: stages[0], next: undefined })
})

it("usa o dia do Brasil e não muda datas sem horário", () => {
  expect(todayIso(new Date("2026-12-24T01:00:00Z"))).toBe("2026-12-23")
  expect(formatDate("2026-12-01")).toBe("01/12/2026")
})

it("vendedor não transfere registros", () => {
  expect(resolveOwner("seller", "eu", "outro")).toBe("eu")
  expect(resolveOwner("manager", "eu", "outro")).toBe("outro")
  expect(resolveOwner("manager", "eu", "")).toBeNull()
})

it("traduz restrições do banco para o campo certo", () => {
  const error = { code: "23503", message: 'violates foreign key constraint "deals_organization_id_owner_id_fkey"' } as Parameters<typeof databaseFailure>[0]
  expect(databaseFailure(error, OWNER_CONSTRAINT)).toMatchObject({ ok: false, fieldErrors: { ownerId: [expect.any(String)] } })
})

it("lista abre em negócios abertos e monta URLs limpas", () => {
  expect(dealListSchema.parse({ status: "x", pagina: "0" })).toEqual({ busca: "", status: "abertos", pagina: 1 })
  expect(dealListUrl({ status: "abertos" })).toBe("/oportunidades")
  expect(dealListUrl({ status: "ganhos", pagina: 3 })).toBe("/oportunidades?status=ganhos&pagina=3")
})
