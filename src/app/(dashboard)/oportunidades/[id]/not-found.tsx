import Link from "next/link"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"

export default function DealNotFound() {
  return (
    <EmptyState title="Negócio não encontrado" description="Ele pode ter sido excluído ou o endereço está incorreto.">
      <Button variant="outline" asChild><Link href="/oportunidades">Ver oportunidades</Link></Button>
    </EmptyState>
  )
}
