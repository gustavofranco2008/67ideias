import { Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { EmptyState } from "@/components/empty-state"
import { PageHeader } from "@/components/page-header"
import { Pagination } from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { CustomerFilters } from "@/features/customers/components/customer-filters"
import { CustomerList } from "@/features/customers/components/customer-list"
import { listCustomers } from "@/features/customers/queries"
import { customerListSchema, PAGE_SIZE } from "@/features/customers/schemas"
import { customerListUrl } from "@/features/customers/search"
import { formatNumber } from "@/lib/utils/format"

export const metadata: Metadata = { title: "Clientes" }

export default async function CustomersPage({ searchParams }: PageProps<"/clientes">) {
  const params = customerListSchema.parse(await searchParams)
  const { customers, total } = await listCustomers(params)
  const filtered = params.busca !== "" || params.status !== "todos"
  const newCustomer = <Button asChild><Link href="/clientes/novo"><Plus aria-hidden />Novo cliente</Link></Button>

  if (total === 0 && !filtered && params.pagina === 1) {
    return (
      <>
        <PageHeader title="Clientes" />
        <EmptyState title="Nenhum cliente cadastrado" description="Cadastre o primeiro para reunir contatos e notas da equipe em um só lugar.">
          {newCustomer}
        </EmptyState>
      </>
    )
  }
  return (
    <>
      <PageHeader title="Clientes" description={`${formatNumber(total)} ${total === 1 ? "cliente" : "clientes"}${filtered ? " neste filtro" : ""}`}>
        {newCustomer}
      </PageHeader>
      <CustomerFilters {...params} />
      {customers.length === 0 ? (
        <EmptyState title="Nenhum cliente encontrado" description="Tente outro termo ou remova os filtros.">
          <Button variant="outline" asChild><Link href="/clientes">Limpar filtros</Link></Button>
        </EmptyState>
      ) : (
        <CustomerList customers={customers} />
      )}
      <Pagination page={params.pagina} pageCount={Math.ceil(total / PAGE_SIZE)} hrefFor={(pagina) => customerListUrl({ ...params, pagina })} />
    </>
  )
}
