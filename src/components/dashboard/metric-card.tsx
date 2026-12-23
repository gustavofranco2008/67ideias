type Props = { label: string; value: string; detail: string }

export function MetricCard({ label, value, detail }: Props) {
  return (
    <div className="flex flex-col justify-center rounded-xl border bg-card px-6 py-5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-tight">
        {value}
        <span className="mt-1 block text-sm font-normal tracking-normal text-muted-foreground">{detail}</span>
      </dd>
    </div>
  )
}
