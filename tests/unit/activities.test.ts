import { describe, expect, it } from "vitest"
import { groupByDue } from "@/features/activities/groups"
import { activityListSchema, activityListUrl, activitySchema, originSchema, originUrl } from "@/features/activities/schemas"
import { isoToLocal, localToIso } from "@/lib/utils/datetime"

const base = { type: "call", title: "Ligar", description: "", dueDate: "", dueTime: "", customerId: "", dealId: "", ownerId: "" }

describe("data e hora do Brasil", () => {
  it("converte para UTC, inclusive na virada do dia", () => {
    expect(localToIso("2026-12-24", "14:30")).toBe("2026-12-24T17:30:00.000Z")
    expect(localToIso("2026-12-31", "23:30")).toBe("2027-01-01T02:30:00.000Z")
  })
  it("respeita o antigo horário de verão", () => expect(localToIso("2018-12-01", "12:00")).toBe("2018-12-01T14:00:00.000Z"))
  it("o que foi salvo volta igual ao formulário", () => {
    for (const [date, time] of [["2026-02-28", "00:00"], ["2026-12-31", "23:59"], ["2018-11-03", "08:15"]] as const) {
      expect(isoToLocal(localToIso(date, time))).toEqual({ date, time })
    }
    expect(isoToLocal("2026-12-24T17:30:00+00:00")).toEqual({ date: "2026-12-24", time: "14:30" })
  })
})

it("agrupa pelo prazo no dia do Brasil", () => {
  const now = new Date("2026-12-25T01:00:00Z") // 24/12, 22h no Brasil
  const items = [
    { id: 1, due_at: "2026-12-25T00:59:00Z" }, { id: 2, due_at: "2026-12-25T02:59:00Z" },
    { id: 3, due_at: "2026-12-25T03:00:00Z" }, { id: 4, due_at: null },
  ]
  expect(groupByDue(items, now).map(({ label, items }) => [label, items.map(({ id }) => id)])).toEqual([
    ["Atrasadas", [1]], ["Hoje", [2]], ["Próximas", [3]], ["Sem data", [4]],
  ])
  expect(groupByDue([], now)).toEqual([])
})

describe("cadastro de atividade", () => {
  it("exige só o título", () => expect(activitySchema.safeParse(base).success).toBe(true))
  it.each([
    ["data sem hora", { dueDate: "2026-12-24" }, "dueTime"], ["hora sem data", { dueTime: "10:00" }, "dueDate"],
    ["hora impossível", { dueDate: "2026-12-24", dueTime: "25:00" }, "dueTime"], ["data impossível", { dueDate: "2026-02-30", dueTime: "10:00" }, "dueDate"],
    ["ano absurdo", { dueDate: "0002-01-01", dueTime: "10:00" }, "dueDate"], ["tipo forjado", { type: "x" }, "type"], ["negócio forjado", { dealId: "x" }, "dealId"],
  ])("rejeita %s", (_, change, field) => {
    expect(activitySchema.safeParse({ ...base, ...change }).error?.issues.map(({ path }) => path[0])).toEqual([field])
  })
  it("mostra a falta da hora junto com outros erros", () => {
    expect(activitySchema.safeParse({ ...base, title: "", dueDate: "2026-12-24" }).error?.issues.map(({ path }) => path[0])).toEqual(["title", "dueTime"])
  })
})

it("volta para a origem sem aceitar endereços externos", () => {
  expect(originUrl("negocio", { dealId: "d", customerId: "c" })).toBe("/oportunidades/d")
  expect(originUrl("cliente", { customerId: "c" })).toBe("/clientes/c")
  expect(originUrl("cliente", {})).toBe("/atividades")
  expect(originSchema.parse("https://exemplo.com")).toBe("lista")
})

it("lista abre nas pendentes e monta URLs limpas", () => {
  expect(activityListSchema.parse({ status: "x", de: 1, pagina: "a" })).toEqual({ busca: "", status: "pendentes", de: "equipe", pagina: 1 })
  expect(activityListUrl({ status: "concluidas", de: "mim", pagina: 1 })).toBe("/atividades?status=concluidas&de=mim")
})
