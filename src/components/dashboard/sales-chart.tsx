"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { formatCompactCurrency, formatCurrency } from "@/lib/utils/format"

type Props = { data: { month: string; value: number }[] }

export function SalesChart({ data }: Props) {
  return (
    <ChartContainer
      config={{ value: { label: "Vendas ganhas", color: "var(--purple)" } }}
      className="aspect-auto h-56 w-full"
      role="img"
      aria-label={`Vendas ganhas por mês: ${data.map((d) => `${d.month}, ${formatCurrency(d.value)}`).join("; ")}`}
    >
      <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width={68} tickFormatter={formatCompactCurrency} />
        <ChartTooltip content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />} />
        <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={44} />
      </BarChart>
    </ChartContainer>
  )
}
