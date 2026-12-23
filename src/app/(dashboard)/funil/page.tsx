import { Filter } from "lucide-react"
import type { Metadata } from "next"
import { UpcomingModule } from "@/components/upcoming-module"

export const metadata: Metadata = { title: "Funil de vendas" }

export default function PipelinePage() {
  return (
    <UpcomingModule
      title="Funil de vendas" icon={Filter} summary="Cada negociação na etapa certa."
      capabilities={[
        "Mover negócios entre as etapas do funil.",
        "Ver o valor acumulado em cada etapa.",
        "Adaptar as etapas ao processo da sua empresa.",
      ]}
    />
  )
}
