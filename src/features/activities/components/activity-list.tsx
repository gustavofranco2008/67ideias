import { Circle, CircleCheck } from "lucide-react"
import Link from "next/link"
import { ActionButton } from "@/components/action-button"
import type { SessionContext } from "@/features/auth/session"
import { canEditRecord } from "@/lib/permissions"
import { cn } from "@/lib/utils"
import { formatDateTime } from "@/lib/utils/format"
import { setActivityDone } from "../actions"
import { dueGroup } from "../groups"
import type { listActivities } from "../queries"
import type { ActivityOrigin } from "../schemas"
import { activityTypeInfo } from "../types"

type Activity = Awaited<ReturnType<typeof listActivities>>["activities"][number]
type Props = { activities: Activity[]; viewer: SessionContext; origin: ActivityOrigin }

export function ActivityList({ activities, ...props }: Props) {
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card">
      {activities.map((activity) => <ActivityItem key={activity.id} activity={activity} {...props} />)}
    </ul>
  )
}

function ActivityItem({ activity, viewer, origin }: Omit<Props, "activities"> & { activity: Activity }) {
  const { label, icon: Icon } = activityTypeInfo(activity.type)
  const done = activity.completed_at !== null
  const editable = canEditRecord(viewer.role, viewer.profile.id, activity.owner_id)
  const late = !done && dueGroup(activity.due_at, new Date()) === "late"
  const DoneIcon = done ? CircleCheck : Circle

  return (
    <li className="flex items-start gap-2 px-3 py-3 sm:px-4">
      {editable ? (
        <ActionButton
          variant="ghost" size="icon" aria-label={`${done ? "Reabrir" : "Concluir"} ${activity.title}`}
          className={cn("text-muted-foreground", done && "text-success")} action={setActivityDone.bind(null, activity.id, !done)}
        >
          <DoneIcon aria-hidden className="size-5" />
        </ActionButton>
      ) : (
        <span role="img" aria-label={done ? "Concluída" : "Pendente"} className="grid size-9 shrink-0 place-items-center text-muted-foreground">
          <DoneIcon aria-hidden className="size-5 opacity-50" />
        </span>
      )}
      <div className="min-w-0 flex-1 py-1.5">
        <p className={cn("font-medium wrap-anywhere", done && "text-muted-foreground")}>
          {editable
            ? <Link href={`/atividades/${activity.id}/editar?origem=${origin}`} className="hover:underline">{activity.title}</Link>
            : activity.title}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Icon aria-hidden className="size-3.5" />{label}</span>
          {done
            ? <span>Concluída em {formatDateTime(activity.completed_at!)}</span>
            : activity.due_at && <time dateTime={activity.due_at} className={cn(late && "text-warning")}>{late && "Venceu em "}{formatDateTime(activity.due_at)}</time>}
          <span>{activity.owner?.profile.full_name ?? "Sem responsável"}</span>
        </p>
        <p className="flex flex-wrap gap-x-3 text-sm">
          {origin !== "cliente" && activity.customer && <RecordLink href={`/clientes/${activity.customer.id}`}>{activity.customer.name}</RecordLink>}
          {origin !== "negocio" && activity.deal && <RecordLink href={`/oportunidades/${activity.deal.id}`}>{activity.deal.title}</RecordLink>}
        </p>
        {activity.description && <p className="mt-1.5 text-sm wrap-anywhere whitespace-pre-wrap text-muted-foreground">{activity.description}</p>}
      </div>
    </li>
  )
}

function RecordLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} className="mt-0.5 underline underline-offset-4 wrap-anywhere">{children}</Link>
}
