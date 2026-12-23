import { expect, it } from "vitest"
import { winRate } from "@/features/deals/win-rate"
import { formatCurrency, formatDateTime, formatShortMonth, initials } from "@/lib/utils/format"

it("formata em real brasileiro", () => expect(formatCurrency(1234.5).replace(/\s/g, " ")).toBe("R$ 1.234,50"))
it("usa o horário de São Paulo", () => expect(formatDateTime("2026-01-01T01:00:00Z")).toBe("31/12/2025, 22:00"))
it("não desloca o mês de datas sem horário", () => expect(formatShortMonth("2026-03-01")).toBe("mar"))
it("gera iniciais", () => {
  expect(initials("Ana Maria Lima")).toBe("AL")
  expect(initials("Ana")).toBe("A")
})
it("calcula a taxa de conversão sem dividir por zero", () => {
  expect(winRate(0, 0)).toBeNull()
  expect(winRate(3, 1)).toBe(0.75)
})
