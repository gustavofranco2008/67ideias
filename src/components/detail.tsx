/** Item de uma lista de dados `<dl>`; vazio aparece como não informado. */
export function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 wrap-anywhere">{children || <span className="text-muted-foreground">Não informado</span>}</dd>
    </div>
  )
}
