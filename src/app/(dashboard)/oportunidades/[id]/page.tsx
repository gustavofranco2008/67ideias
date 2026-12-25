import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ConfirmAction } from "@/components/confirm-action"
import { Detail } from "@/components/detail"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { RelatedActivities } from "@/features/activities/components/related-activities"
import { requireOrganization } from "@/features/auth/session"
import { deleteDeal } from "@/features/deals/actions"
import { DealActions } from "@/features/deals/components/deal-actions"
import { DealStatus } from "@/features/deals/components/deal-status"
import { getDeal, getStages } from "@/features/deals/queries"
import { can, canEditRecord } from "@/lib/permissions"
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils/format"

export async function generateMetadata({ params }: PageProps<"/oportunidades/[id]">): Promise<Metadata> {
  const deal = await getDeal((await params).id)
  return { title: deal?.title ?? "Negócio não encontrado" }
}

export default async function DealPage({ params }: PageProps<"/oportunidades/[id]">) {
  const { id } = await params
  const [{ profile, role }, deal, stages] = await Promise.all([requireOrganization(), getDeal(id), getStages()])
  if (!deal) notFound()
  const editable = canEditRecord(role, profile.id, deal.owner_id)

  return (
    <>
      <Link href="/oportunidades" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" />Oportunidades
      </Link>
      <PageHeader title={deal.title}>
        {editable && <Button variant="outline" asChild><Link href={`/oportunidades/${deal.id}/editar`}>Editar</Link></Button>}
        {can(role, "records:manage-all") && (
          <ConfirmAction
            title={`Excluir ${deal.title}?`}
            description="As notas e atividades deste negócio também serão excluídas, e ele deixa de contar nos resultados. Esta ação não pode ser desfeita."
            confirmLabel="Excluir negócio"
            action={deleteDeal.bind(null, deal.id)}
            trigger={<Button variant="ghost" className="text-destructive hover:text-destructive">Excluir</Button>}
          />
        )}
      </PageHeader>
      <section className="rounded-xl border bg-card p-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-3xl font-semibold tracking-tight">{formatCurrency(deal.value)}</p>
          <DealStatus status={deal.status} stage={deal.stage.name} />
        </div>
        {editable && (
          <div className="mt-6">
            <DealActions dealId={deal.id} status={deal.status} stageId={deal.stage_id} stages={stages.map(({ id, name }) => ({ id, name }))} />
          </div>
        )}
      </section>
      <dl className="mt-6 grid gap-5 rounded-xl border bg-card p-6 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Cliente">
          {deal.customer && <Link href={`/clientes/${deal.customer.id}`} className="underline underline-offset-4">{deal.customer.name}</Link>}
        </Detail>
        <Detail label="Previsão de fechamento">{deal.expected_close_date && formatDate(deal.expected_close_date)}</Detail>
        <Detail label="Responsável">{deal.owner?.profile.full_name}</Detail>
        <Detail label="Cadastrado em">{formatDateTime(deal.created_at)}</Detail>
        {deal.closed_at && <Detail label="Encerrado em">{formatDateTime(deal.closed_at)}</Detail>}
        {deal.status === "lost" && <Detail label="Motivo da perda">{deal.lost_reason}</Detail>}
      </dl>
      <div className="mt-6"><RelatedActivities origin="negocio" id={deal.id} /></div>
    </>
  )
}
