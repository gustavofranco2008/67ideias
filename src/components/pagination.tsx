import Link from "next/link"
import { Button } from "@/components/ui/button"

type Props = { page: number; pageCount: number; hrefFor: (page: number) => string }

export function Pagination({ page, pageCount, hrefFor }: Props) {
  if (pageCount <= 1) return null
  return (
    <nav aria-label="Paginação" className="mt-4 flex items-center justify-between gap-4">
      <Step href={page > 1 ? hrefFor(page - 1) : undefined}>Anterior</Step>
      <p className="text-sm text-muted-foreground">Página {page} de {pageCount}</p>
      <Step href={page < pageCount ? hrefFor(page + 1) : undefined}>Próxima</Step>
    </nav>
  )
}

function Step({ href, children }: { href?: string; children: string }) {
  return href
    ? <Button variant="outline" asChild><Link href={href}>{children}</Link></Button>
    : <Button variant="outline" disabled>{children}</Button>
}
