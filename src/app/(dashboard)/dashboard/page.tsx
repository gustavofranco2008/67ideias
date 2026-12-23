import type { Metadata } from "next"
import { MetricCard } from "@/components/dashboard/metric-card"
import { RecentActivities } from "@/components/dashboard/recent-activities"
import { SalesChart } from "@/components/dashboard/sales-chart"
import { PageHeader } from "@/components/page-header"
import { getRecentActivities } from "@/features/activities/queries"
import { requireOrganization } from "@/features/auth/session"
import { getDashboardMetrics, getMonthlySales } from "@/features/deals/queries"
import { winRate } from "@/features/deals/win-rate"
import { formatCurrency, formatMonth, formatNumber, formatPercent, formatShortMonth } from "@/lib/utils/format"

export const metadata: Metadata = { title: "Dashboard" }

const plural = (count: number, one: string, many: string) => `${formatNumber(count)} ${count === 1 ? one : many}`

export default async function DashboardPage() {
  const { organization } = await requireOrganization()
  const [metrics, sales, activities] = await Promise.all([
    getDashboardMetrics(organization.id),
    getMonthlySales(organization.id),
    getRecentActivities(organization.id),
  ])
  const rate = winRate(metrics.won_month_count, metrics.lost_month_count)
  const hasSales = sales.some((month) => month.won_count > 0)

  return (
    <div className="duration-500 animate-in fade-in">
      <PageHeader title="Dashboard" description={`Resultados de ${formatMonth(new Date())}`} />
      <dl className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-6">
        <div className="rounded-xl border bg-card p-6 lg:row-span-3">
          <dt className="text-sm text-muted-foreground">Vendas ganhas no mês</dt>
          <dd>
            <p className="mt-1 text-4xl font-semibold tracking-tight">{formatCurrency(metrics.won_month_value)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{plural(metrics.won_month_count, "negócio fechado", "negócios fechados")}</p>
            <div className="mt-8">
              {hasSales ? (
                <SalesChart data={sales.map(({ month, won_value }) => ({ month: formatShortMonth(month), value: won_value }))} />
              ) : (
                <p className="grid h-56 place-items-center rounded-lg border border-dashed px-6 text-center text-sm text-muted-foreground">
                  Ainda não há vendas nos últimos seis meses. O gráfico aparece a partir do primeiro negócio ganho.
                </p>
              )}
            </div>
          </dd>
        </div>
        <MetricCard
          label="Em negociação" value={formatCurrency(metrics.open_deals_value)}
          detail={plural(metrics.open_deals_count, "negócio aberto", "negócios abertos")}
        />
        <MetricCard
          label="Taxa de conversão" value={rate === null ? "Sem dados" : formatPercent(rate)}
          detail={rate === null ? "Nenhum negócio encerrado no mês" : "Ganhos entre os encerrados no mês"}
        />
        <MetricCard
          label="Clientes ativos" value={formatNumber(metrics.customers_count)}
          detail={metrics.customers_count === 0 ? "Nenhum cliente cadastrado" : "Na base da empresa"}
        />
      </dl>
      <section className="mt-4 rounded-xl border bg-card p-6 lg:mt-6">
        <h2 className="font-medium">Atividades recentes</h2>
        <div className="mt-3"><RecentActivities activities={activities} /></div>
      </section>
    </div>
  )
}
