import { Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { EmptyState } from "@/components/empty-state"
import { ListFilters } from "@/components/list-filters"
import { PageHeader } from "@/components/page-header"
import { Pagination } from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { DealList } from "@/features/deals/components/deal-list"
import { listDeals } from "@/features/deals/queries"
import { dealListSchema, dealListUrl, PAGE_SIZE } from "@/features/deals/schemas"
import { formatNumber } from "@/lib/utils/format"

export const metadata: Metadata = { title: "Oportunidades" }

const EMPTY = {
  abertos: ["Nenhum negócio em aberto", "Cadastre uma negociação para acompanhar valor, etapa e previsão de fechamento."],
  ganhos: ["Nenhum negócio ganho", "Os negócios marcados como ganhos aparecem aqui."],
  perdidos: ["Nenhum negócio perdido", "Os negócios marcados como perdidos aparecem aqui."],
  todos: ["Nenhum negócio cadastrado", "Cadastre uma negociação para acompanhar valor, etapa e previsão de fechamento."],
} as const

export default async function OpportunitiesPage({ searchParams }: PageProps<"/oportunidades">) {
  const params = dealListSchema.parse(await searchParams)
  const { deals, total } = await listDeals(params)
  const [emptyTitle, emptyDescription] = EMPTY[params.status]
  return (
    <>
      <PageHeader title="Oportunidades" description={`${formatNumber(total)} ${total === 1 ? "negócio" : "negócios"}`}>
        <Button asChild><Link href="/oportunidades/novo"><Plus aria-hidden />Novo negócio</Link></Button>
      </PageHeader>
      <ListFilters
        action="/oportunidades" search={params.busca} searchLabel="Buscar negócios" placeholder="Título do negócio"
        status={params.status} defaultStatus="abertos"
        statuses={[["abertos", "Abertos"], ["ganhos", "Ganhos"], ["perdidos", "Perdidos"], ["todos", "Todos"]]}
        hrefFor={(status) => dealListUrl({ busca: params.busca, status })}
      />
      {deals.length > 0 ? <DealList deals={deals} /> : params.busca || params.pagina > 1 ? (
        <EmptyState title="Nenhum negócio encontrado" description="Tente outro termo ou remova os filtros.">
          <Button variant="outline" asChild><Link href="/oportunidades">Limpar filtros</Link></Button>
        </EmptyState>
      ) : <EmptyState title={emptyTitle} description={emptyDescription} />}
      <Pagination page={params.pagina} pageCount={Math.ceil(total / PAGE_SIZE)} hrefFor={(pagina) => dealListUrl({ ...params, pagina })} />
    </>
  )
}
