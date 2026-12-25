import { Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { EmptyState } from "@/components/empty-state"
import { ListFilters } from "@/components/list-filters"
import { PageHeader } from "@/components/page-header"
import { Pagination } from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { ActivityList } from "@/features/activities/components/activity-list"
import { groupByDue } from "@/features/activities/groups"
import { listActivities } from "@/features/activities/queries"
import { activityListSchema, activityListUrl, PAGE_SIZE } from "@/features/activities/schemas"
import { requireOrganization } from "@/features/auth/session"
import { formatNumber } from "@/lib/utils/format"

export const metadata: Metadata = { title: "Atividades" }

export default async function ActivitiesPage({ searchParams }: PageProps<"/atividades">) {
  const params = activityListSchema.parse(await searchParams)
  const [viewer, { activities, total }] = await Promise.all([requireOrganization(), listActivities(params)])
  const pending = params.status === "pendentes"
  const mine = params.de === "mim"
  const noun = pending ? ["pendente", "pendentes"] : ["concluída", "concluídas"]

  return (
    <>
      <PageHeader title="Atividades" description={`${formatNumber(total)} ${total === 1 ? noun[0] : noun[1]}`}>
        <Button asChild><Link href="/atividades/nova"><Plus aria-hidden />Nova atividade</Link></Button>
      </PageHeader>
      <ListFilters
        action="/atividades" search={params.busca} searchLabel="Buscar atividades" placeholder="O que fazer"
        status={params.status} defaultStatus="pendentes" statuses={[["pendentes", "Pendentes"], ["concluidas", "Concluídas"]]}
        hidden={mine ? { de: "mim" } : undefined}
        hrefFor={(status) => activityListUrl({ ...params, status, pagina: 1 })}
      />
      <Link
        href={activityListUrl({ ...params, de: mine ? "equipe" : "mim", pagina: 1 })}
        className="mb-5 inline-block text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        {mine ? "Ver as de toda a equipe" : "Ver só as minhas"}
      </Link>
      {activities.length === 0 ? (
        params.busca || params.pagina > 1 ? (
          <EmptyState title="Nenhuma atividade encontrada" description="Tente outro termo ou remova os filtros.">
            <Button variant="outline" asChild><Link href="/atividades">Limpar filtros</Link></Button>
          </EmptyState>
        ) : pending ? (
          <EmptyState title="Nada pendente" description="Cadastre tarefas, ligações e reuniões para saber o que fazer em cada dia." />
        ) : <EmptyState title="Nenhuma atividade concluída" description="As atividades concluídas aparecem aqui." />
      ) : pending ? (
        <div className="grid gap-6">
          {groupByDue(activities).map(({ group, label, items }) => (
            <section key={group} aria-labelledby={`grupo-${group}`}>
              <h2 id={`grupo-${group}`} className="mb-2 font-medium">{label}</h2>
              <ActivityList activities={items} viewer={viewer} origin="lista" />
            </section>
          ))}
        </div>
      ) : <ActivityList activities={activities} viewer={viewer} origin="lista" />}
      <Pagination page={params.pagina} pageCount={Math.ceil(total / PAGE_SIZE)} hrefFor={(pagina) => activityListUrl({ ...params, pagina })} />
    </>
  )
}
