import { Target } from "lucide-react"
import type { Metadata } from "next"
import { UpcomingModule } from "@/components/upcoming-module"

export const metadata: Metadata = { title: "Oportunidades" }

export default function OpportunitiesPage() {
  return (
    <UpcomingModule
      title="Oportunidades" icon={Target} summary="Do primeiro contato à negociação, sem perder nenhum interessado."
      capabilities={[
        "Registrar leads e a origem de cada um.",
        "Qualificar contatos e convertê-los em clientes.",
        "Abrir negócios com valor e previsão de fechamento.",
      ]}
    />
  )
}
