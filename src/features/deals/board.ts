import { sumMoney } from "@/lib/validations/money"

type Stage = { id: string; name: string }
type BoardDeal = { stage_id: string; value: number }

/** Agrupa os negócios por etapa, com o total e as etapas vizinhas de cada coluna. */
export function buildBoard<S extends Stage, D extends BoardDeal>(stages: S[], deals: D[]) {
  return stages.map((stage, index) => {
    const stageDeals = deals.filter((deal) => deal.stage_id === stage.id)
    return {
      stage,
      deals: stageDeals,
      total: sumMoney(stageDeals.map((deal) => deal.value)),
      previous: stages[index - 1],
      next: stages[index + 1],
    }
  })
}
