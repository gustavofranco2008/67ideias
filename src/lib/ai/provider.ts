import "server-only"
import { AINotConfiguredError, type AIProvider } from "./types"

/**
 * Ponto único de escolha do fornecedor. Nesta etapa não há nenhum, de propósito:
 * nenhuma chamada externa ou paga é possível. O adaptador da Anthropic entrará aqui.
 */
export function getAIProvider(): AIProvider {
  throw new AINotConfiguredError()
}
