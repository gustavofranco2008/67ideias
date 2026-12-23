import { Users } from "lucide-react"
import type { Metadata } from "next"
import { UpcomingModule } from "@/components/upcoming-module"

export const metadata: Metadata = { title: "Clientes" }

export default function CustomersPage() {
  return (
    <UpcomingModule
      title="Clientes" icon={Users} summary="A base de clientes da sua empresa em um só lugar."
      capabilities={[
        "Cadastrar empresas e pessoas com CNPJ ou CPF.",
        "Ver o histórico de negócios, notas e atividades de cada cliente.",
        "Definir quem da equipe é responsável pelo relacionamento.",
      ]}
    />
  )
}
