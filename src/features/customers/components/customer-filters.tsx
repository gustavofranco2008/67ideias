import { Search } from "lucide-react"
import Form from "next/form"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { CustomerListParams } from "../schemas"
import { customerListUrl } from "../search"

const STATUSES = [["todos", "Todos"], ["ativos", "Ativos"], ["inativos", "Inativos"]] as const

export function CustomerFilters({ busca, status }: CustomerListParams) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Form action="/clientes" role="search" className="flex flex-1 gap-2 sm:max-w-md">
        <Input
          key={busca} type="search" name="busca" defaultValue={busca} maxLength={100}
          aria-label="Buscar clientes" placeholder="Nome, e-mail, documento ou telefone"
        />
        {status !== "todos" && <input type="hidden" name="status" value={status} />}
        <Button type="submit" variant="secondary" size="icon" aria-label="Buscar"><Search aria-hidden /></Button>
      </Form>
      <nav aria-label="Filtrar por situação" className="flex gap-1">
        {STATUSES.map(([value, label]) => (
          <Link
            key={value} href={customerListUrl({ busca, status: value })} aria-current={status === value ? "true" : undefined}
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
