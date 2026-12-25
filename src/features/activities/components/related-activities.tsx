import Link from "next/link"
import { Button } from "@/components/ui/button"
import { requireOrganization } from "@/features/auth/session"
import { formatNumber } from "@/lib/utils/format"
import { getRelatedActivities, RELATED_LIMIT } from "../queries"
import { ActivityList } from "./activity-list"

/** Atividades na página de um cliente ou negócio. */
export async function RelatedActivities({ origin, id }: { origin: "cliente" | "negocio"; id: string }) {
  const [viewer, { activities, total }] = await Promise.all([
    requireOrganization(), getRelatedActivities(origin === "cliente" ? "customer_id" : "deal_id", id),
  ])
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="font-medium">Atividades</h2>
        <Button variant="outline" size="sm" asChild><Link href={`/atividades/nova?${origin}=${id}`}>Nova atividade</Link></Button>
      </div>
      {activities.length > 0
        ? <ActivityList activities={activities} viewer={viewer} origin={origin} />
        : <p className="rounded-xl border border-dashed px-6 py-8 text-center text-sm text-muted-foreground">Nenhuma atividade registrada</p>}
      {total > RELATED_LIMIT && <p className="mt-2 text-xs text-muted-foreground">Mostrando {RELATED_LIMIT} de {formatNumber(total)} atividades.</p>}
    </section>
  )
}
