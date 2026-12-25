import Link from "next/link"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"

export default function ActivityNotFound() {
  return (
    <EmptyState title="Atividade não encontrada" description="Ela pode ter sido excluída ou o endereço está incorreto.">
      <Button variant="outline" asChild><Link href="/atividades">Ver atividades</Link></Button>
    </EmptyState>
  )
}
