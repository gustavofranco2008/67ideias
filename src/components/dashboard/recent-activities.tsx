import { activityTypeInfo } from "@/features/activities/types"
import { formatDateTime } from "@/lib/utils/format"

type Activity = { id: string; type: string; title: string; created_at: string; completed_at: string | null }

export function RecentActivities({ activities }: { activities: Activity[] }) {
  if (activities.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Nenhuma atividade registrada. As mais recentes da equipe aparecerão aqui.
      </p>
    )
  }
  return (
    <ul className="divide-y">
      {activities.map(({ id, type, title, created_at, completed_at }) => {
        const Icon = activityTypeInfo(type).icon
        return (
          <li key={id} className="flex items-center gap-4 py-3">
            <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate text-sm">{title}</span>
            <span className="hidden text-sm text-muted-foreground sm:block">{completed_at ? "Concluída" : "Pendente"}</span>
            <time dateTime={created_at} className="text-sm text-muted-foreground tabular-nums">{formatDateTime(created_at)}</time>
          </li>
        )
      })}
    </ul>
  )
}
