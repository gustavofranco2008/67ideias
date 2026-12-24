import { ListFilters } from "@/components/list-filters"
import type { CustomerListParams } from "../schemas"
import { customerListUrl } from "../search"

export function CustomerFilters({ busca, status }: CustomerListParams) {
  return (
    <ListFilters
      action="/clientes" search={busca} searchLabel="Buscar clientes" placeholder="Nome, e-mail, documento ou telefone"
      status={status} defaultStatus="todos" statuses={[["todos", "Todos"], ["ativos", "Ativos"], ["inativos", "Inativos"]]}
      hrefFor={(value) => customerListUrl({ busca, status: value })}
    />
  )
}
