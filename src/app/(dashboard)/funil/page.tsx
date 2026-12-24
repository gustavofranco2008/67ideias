import { Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { requireOrganization } from "@/features/auth/session"
import { buildBoard } from "@/features/deals/board"
import { DealBoard } from "@/features/deals/components/deal-board"
import { getOpenDeals, getStages } from "@/features/deals/queries"
import { canEditRecord } from "@/lib/permissions"
import { formatNumber } from "@/lib/utils/format"

export const metadata: Metadata = { title: "Funil de vendas" }

export default async function PipelinePage() {
  const [{ profile, role }, stages, { deals, total }] = await Promise.all([requireOrganization(), getStages(), getOpenDeals()])
  return (
    <>
      <PageHeader title="Funil de vendas" description={`${formatNumber(total)} ${total === 1 ? "negócio aberto" : "negócios abertos"}`}>
        <Button asChild><Link href="/oportunidades/novo"><Plus aria-hidden />Novo negócio</Link></Button>
      </PageHeader>
      {total > deals.length && (
        <p className="mb-4 text-sm text-warning">
          O funil mostra {formatNumber(deals.length)} dos {formatNumber(total)} negócios abertos. Os totais por etapa consideram só os exibidos.
        </p>
      )}
      <DealBoard columns={buildBoard(stages, deals)} canEdit={(deal) => canEditRecord(role, profile.id, deal.owner_id)} />
    </>
  )
}
