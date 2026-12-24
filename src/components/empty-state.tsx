type Props = { title: string; description: string; children?: React.ReactNode }

export function EmptyState({ title, description, children }: Props) {
  return (
    <div className="rounded-xl border border-dashed px-6 py-16 text-center">
      <h2 className="font-medium">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
