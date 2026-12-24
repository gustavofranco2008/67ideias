import Link from "next/link"
import { formatCurrency } from "@/lib/utils/format"
import type { listDeals } from "../queries"
import { DealStatus } from "./deal-status"
import { ExpectedDate } from "./expected-date"

type Deals = Awaited<ReturnType<typeof listDeals>>["deals"]

export function DealList({ deals, showCustomer = true }: { deals: Deals; showCustomer?: boolean }) {
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card">
      {deals.map((deal) => (
        <li key={deal.id}>
          <Link
            href={`/oportunidades/${deal.id}`}
            className="flex items-center gap-4 px-4 py-4 transition-colors outline-none hover:bg-accent/50 focus-visible:bg-accent sm:px-6"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{deal.title}</p>
              {showCustomer && <p className="truncate text-sm text-muted-foreground">{deal.customer?.name ?? "Sem cliente"}</p>}
              {deal.status === "open" && <ExpectedDate date={deal.expected_close_date} />}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <p className="text-sm font-medium tabular-nums">{formatCurrency(deal.value)}</p>
              <DealStatus status={deal.status} stage={deal.stage.name} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
