import { expect, it, vi } from "vitest"
import { AINotConfiguredError, type AIProvider } from "@/lib/ai/types"
import { runAITask } from "@/services/ai-service"

const fakeProvider = () => ({
  name: "teste",
  generate: vi.fn<AIProvider["generate"]>().mockResolvedValue({ text: "ok", usage: { inputTokens: 1, outputTokens: 1 } }),
})

it("sem fornecedor configurado, falha explicitamente em vez de simular resposta", async () => {
  await expect(runAITask("sales-assistant", { question: "Oi" })).rejects.toThrow(AINotConfiguredError)
})

it("traduz a tarefa para o contrato neutro do fornecedor", async () => {
  const provider = fakeProvider()
  await runAITask("message-draft", { channel: "email", goal: "Retomar contato", context: "Proposta enviada" }, provider)
  const request = provider.generate.mock.calls[0]![0]
  expect(request.messages[0]!.content).toContain("Retomar contato")
  expect(request.maxOutputTokens).toBeGreaterThan(0)
})

it("valida a entrada antes de chamar o fornecedor", async () => {
  const provider = fakeProvider()
  await expect(runAITask("sales-assistant", { question: " " }, provider)).rejects.toThrow()
  expect(provider.generate).not.toHaveBeenCalled()
})
