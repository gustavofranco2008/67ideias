import { Sparkles } from "lucide-react"
import type { Metadata } from "next"
import { UpcomingModule } from "@/components/upcoming-module"

export const metadata: Metadata = { title: "Assistente IA" }

export default function AssistantPage() {
  return (
    <UpcomingModule
      title="Assistente IA" icon={Sparkles} summary="Apoio inteligente para a sua equipe vender melhor."
      capabilities={[
        "Tirar dúvidas sobre suas negociações.",
        "Gerar rascunhos de mensagens para revisar e enviar.",
        "Receber análises de vendas e sugestões de próximos passos.",
      ]}
    />
  )
}
