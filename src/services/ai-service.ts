import "server-only"
import type { z } from "zod"
import { aiTasks, type AITaskName, type AITasks } from "@/features/ai/tasks"
import { getAIProvider } from "@/lib/ai/provider"
import type { AIProvider, AIResponse } from "@/lib/ai/types"

/** Executa uma tarefa comercial de IA sem expor o fornecedor a quem chama. */
export async function runAITask<N extends AITaskName>(
  name: N,
  input: z.input<AITasks[N]["input"]>,
  provider: AIProvider = getAIProvider(),
): Promise<AIResponse> {
  const task = aiTasks[name]
  const parsed = task.input.parse(input)
  return provider.generate({
    instructions: task.instructions,
    // A correlação entre nome e entrada é garantida pela assinatura da função.
    messages: [{ role: "user", content: (task.prompt as (value: unknown) => string)(parsed) }],
    maxOutputTokens: task.maxOutputTokens,
  })
}
