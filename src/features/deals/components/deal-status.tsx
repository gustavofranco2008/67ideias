import { cn } from "@/lib/utils"

const CLOSED = { won: ["Ganho", "text-success"], lost: ["Perdido", "text-destructive"] } as const

/** Etapa atual do negócio aberto, ou o resultado do encerrado. */
export function DealStatus({ status, stage }: { status: string; stage?: string }) {
  const closed = status === "won" || status === "lost" ? CLOSED[status] : null
  return (
    <span className={cn("shrink-0 rounded-md bg-secondary px-2 py-1 text-xs text-muted-foreground", closed?.[1])}>
      {closed?.[0] ?? stage}
    </span>
  )
}
