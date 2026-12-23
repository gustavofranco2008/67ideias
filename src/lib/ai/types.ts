/** Contrato independente de fornecedor. SDKs concretos só podem ser importados em src/lib/ai/. */
export type AIMessage = { role: "user" | "assistant"; content: string }

export type AIRequest = {
  instructions: string
  messages: AIMessage[]
  maxOutputTokens: number
}

export type AIResponse = {
  text: string
  usage: { inputTokens: number; outputTokens: number }
}

export interface AIProvider {
  readonly name: string
  generate(request: AIRequest): Promise<AIResponse>
}

export class AINotConfiguredError extends Error {
  constructor() {
    super("Nenhum fornecedor de IA está configurado.")
    this.name = "AINotConfiguredError"
  }
}
