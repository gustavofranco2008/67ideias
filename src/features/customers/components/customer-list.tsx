import { Building2, UserRound } from "lucide-react"
import Link from "next/link"
import { formatDocument, formatPhone } from "@/lib/utils/format"
import type { listCustomers } from "../queries"

type Customers = Awaited<ReturnType<typeof listCustomers>>["customers"]

export function CustomerList({ customers }: { customers: Customers }) {
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card">
      {customers.map((customer) => {
        const Icon = customer.type === "company" ? Building2 : UserRound
        const contact = [customer.phone && formatPhone(customer.phone), customer.email].filter(Boolean).join(", ")
        return (
          <li key={customer.id}>
            <Link
              href={`/clientes/${customer.id}`}
              className="flex items-center gap-4 px-4 py-4 transition-colors outline-none hover:bg-accent/50 focus-visible:bg-accent sm:px-6"
            >
              <Icon aria-label={customer.type === "company" ? "Empresa" : "Pessoa física"} role="img" className="size-5 shrink-0 text-muted-foreground" />
              <div className="grid min-w-0 flex-1 gap-x-6 gap-y-0.5 sm:grid-cols-2 sm:items-center">
                <div className="min-w-0">
                  <p className="truncate font-medium">{customer.name}</p>
                  {customer.document && <p className="truncate text-sm text-muted-foreground tabular-nums">{formatDocument(customer.document)}</p>}
                </div>
                <div className="min-w-0 text-sm text-muted-foreground">
                  <p className="truncate">{contact || "Sem contato cadastrado"}</p>
                  <p className="hidden truncate sm:block">{customer.owner?.profile.full_name ?? "Sem responsável"}</p>
                </div>
              </div>
              {customer.status === "inactive" && <span className="shrink-0 rounded-md bg-secondary px-2 py-1 text-xs text-muted-foreground">Inativo</span>}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
