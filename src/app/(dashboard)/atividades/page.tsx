import { CalendarCheck } from "lucide-react"
import type { Metadata } from "next"
import { UpcomingModule } from "@/components/upcoming-module"

export const metadata: Metadata = { title: "Atividades" }

export default function ActivitiesPage() {
  return (
    <UpcomingModule
      title="Atividades" icon={CalendarCheck} summary="O dia comercial da equipe organizado."
      capabilities={[
        "Agendar ligações, reuniões, e-mails e tarefas.",
        "Acompanhar o que está pendente ou atrasado.",
        "Vincular cada atividade a um cliente ou negócio.",
      ]}
    />
  )
}
