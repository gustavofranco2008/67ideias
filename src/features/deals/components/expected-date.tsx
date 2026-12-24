import { cn } from "@/lib/utils"
import { formatDate, todayIso } from "@/lib/utils/format"

export function ExpectedDate({ date }: { date: string | null }) {
  if (!date) return null
  const late = date < todayIso()
  return (
    <p className={cn("text-xs text-muted-foreground", late && "text-warning")}>
      {late ? "Previsão vencida em" : "Previsão:"} {formatDate(date)}
    </p>
  )
}
