import { Search } from "lucide-react"
import Form from "next/form"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type Props<S extends string> = {
  action: string
  search: string
  searchLabel: string
  placeholder: string
  status: S
  defaultStatus: S
  statuses: readonly (readonly [value: S, label: string])[]
  hrefFor: (status: S) => string
  /** Outros filtros da URL que a busca deve manter. */
  hidden?: Record<string, string>
}

export function ListFilters<S extends string>(
  { action, search, searchLabel, placeholder, status, defaultStatus, statuses, hrefFor, hidden = {} }: Props<S>,
) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Form action={action} role="search" className="flex flex-1 gap-2 sm:max-w-md">
        <Input key={search} type="search" name="busca" defaultValue={search} maxLength={100} aria-label={searchLabel} placeholder={placeholder} />
        {status !== defaultStatus && <input type="hidden" name="status" value={status} />}
        {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
        <Button type="submit" variant="secondary" size="icon" aria-label="Buscar"><Search aria-hidden /></Button>
      </Form>
      <nav aria-label="Filtrar por situação" className="flex gap-1">
        {statuses.map(([value, label]) => (
          <Link
            key={value} href={hrefFor(value)} aria-current={status === value ? "true" : undefined}
            className={cn(
              "rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground",
              status === value && "bg-secondary font-medium text-foreground",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
