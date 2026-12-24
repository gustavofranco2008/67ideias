import Link from "next/link"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"

export default function CustomerNotFound() {
  return (
    <EmptyState title="Cliente não encontrado" description="Ele pode ter sido excluído ou o endereço está incorreto.">
      <Button variant="outline" asChild><Link href="/clientes">Ver todos os clientes</Link></Button>
    </EmptyState>
  )
}
