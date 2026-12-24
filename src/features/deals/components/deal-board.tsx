import { ArrowLeft, ArrowRight } from "lucide-react"
import Link from "next/link"
import { ActionButton } from "@/components/action-button"
import { formatCurrency, formatNumber } from "@/lib/utils/format"
import { moveDeal } from "../actions"
import type { buildBoard } from "../board"
import type { getOpenDeals, getStages } from "../queries"
import { ExpectedDate } from "./expected-date"

type Deal = Awaited<ReturnType<typeof getOpenDeals>>["deals"][number]
type Stage = Awaited<ReturnType<typeof getStages>>[number]
type Column = ReturnType<typeof buildBoard<Stage, Deal>>[number]

export function DealBoard({ columns, canEdit }: { columns: Column[]; canEdit: (deal: Deal) => boolean }) {
  return (
    <div
      role="region" aria-label="Etapas do funil" tabIndex={0}
      className="-mx-4 flex snap-x snap-mandatory scroll-px-4 items-start gap-4 overflow-x-auto px-4 pb-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:mx-0 sm:scroll-px-0 sm:px-0"
    >
      {columns.map((column) => (
        <section key={column.stage.id} aria-labelledby={column.stage.id} className="w-[85%] shrink-0 snap-start rounded-xl border bg-card p-3 sm:w-72 xl:w-0 xl:min-w-60 xl:flex-1">
          <header className="px-1 pb-3">
            <h2 id={column.stage.id} className="flex justify-between gap-2 font-medium">
              <span className="wrap-anywhere">{column.stage.name}</span>
              <span className="text-muted-foreground">{formatNumber(column.deals.length)}</span>
            </h2>
            <p className="text-sm text-muted-foreground tabular-nums">{formatCurrency(column.total)}</p>
          </header>
          {column.deals.length === 0 ? (
            <p className="rounded-lg border border-dashed px-3 py-8 text-center text-sm text-muted-foreground">Nenhum negócio nesta etapa</p>
          ) : (
            <ul className="grid gap-2">
              {column.deals.map((deal) => <DealCard key={deal.id} deal={deal} column={column} editable={canEdit(deal)} />)}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}

function DealCard({ deal, column: { previous, next }, editable }: { deal: Deal; column: Column; editable: boolean }) {
  return (
    <li className="rounded-lg border bg-background p-3">
      <Link href={`/oportunidades/${deal.id}`} className="block rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
        <span className="font-medium wrap-anywhere">{deal.title}</span>
      </Link>
      <p className="truncate text-sm text-muted-foreground">{deal.customer?.name ?? "Sem cliente"}</p>
      <p className="mt-2 text-sm font-medium tabular-nums">{formatCurrency(deal.value)}</p>
      <ExpectedDate date={deal.expected_close_date} />
      {editable && (previous || next) && (
        <div className="mt-3 flex justify-between gap-2">
          {previous && (
            <ActionButton variant="ghost" size="icon" aria-label={`Voltar ${deal.title} para ${previous.name}`} action={moveDeal.bind(null, deal.id, previous.id)}>
              <ArrowLeft aria-hidden />
            </ActionButton>
          )}
          {next && (
            <ActionButton variant="secondary" className="ml-auto min-w-0 shrink" aria-label={`Mover ${deal.title} para ${next.name}`} action={moveDeal.bind(null, deal.id, next.id)}>
              <span className="truncate">{next.name}</span><ArrowRight aria-hidden />
            </ActionButton>
          )}
        </div>
      )}
    </li>
  )
}
