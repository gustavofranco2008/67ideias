import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Página não encontrada</h1>
        <p className="mt-2 text-muted-foreground">O endereço pode ter mudado ou não existir mais.</p>
        <Button asChild className="mt-6"><Link href="/dashboard">Ir para o dashboard</Link></Button>
      </div>
    </main>
  )
}
