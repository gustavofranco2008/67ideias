import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ConfirmAction } from "@/components/confirm-action"
import { Detail } from "@/components/detail"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { RelatedActivities } from "@/features/activities/components/related-activities"
import { requireOrganization } from "@/features/auth/session"
import { deleteCustomer } from "@/features/customers/actions"
import { NoteForm, NoteItem } from "@/features/customers/components/customer-notes"
import { getCustomer, getCustomerNotes, NOTES_LIMIT } from "@/features/customers/queries"
import { DealList } from "@/features/deals/components/deal-list"
import { CUSTOMER_DEALS_LIMIT, getCustomerDeals } from "@/features/deals/queries"
import { can, canEditRecord } from "@/lib/permissions"
import { formatDateTime, formatDocument, formatNumber, formatPhone } from "@/lib/utils/format"

export async function generateMetadata({ params }: PageProps<"/clientes/[id]">): Promise<Metadata> {
  const customer = await getCustomer((await params).id)
  return { title: customer?.name ?? "Cliente não encontrado" }
}

export default async function CustomerPage({ params }: PageProps<"/clientes/[id]">) {
  const { id } = await params
  const [{ profile, role }, customer] = await Promise.all([requireOrganization(), getCustomer(id)])
  if (!customer) notFound()
  const [{ notes, total }, customerDeals] = await Promise.all([getCustomerNotes(customer.id), getCustomerDeals(customer.id)])
  const isCompany = customer.type === "company"

  return (
    <>
      <Link href="/clientes" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" />Clientes
      </Link>
      <PageHeader title={customer.name} description={`${isCompany ? "Empresa" : "Pessoa física"}, ${customer.status === "active" ? "ativo" : "inativo"}`}>
        {canEditRecord(role, profile.id, customer.owner_id) && (
          <Button variant="outline" asChild><Link href={`/clientes/${customer.id}/editar`}>Editar</Link></Button>
        )}
        {can(role, "records:manage-all") && (
          <ConfirmAction
            title={`Excluir ${customer.name}?`}
            description="As notas e atividades deste cliente também serão excluídas. Negócios e leads continuam, mas sem o cliente. Esta ação não pode ser desfeita."
            confirmLabel="Excluir cliente"
            action={deleteCustomer.bind(null, customer.id)}
            trigger={<Button variant="ghost" className="text-destructive hover:text-destructive">Excluir</Button>}
          />
        )}
      </PageHeader>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <dl className="grid gap-5 rounded-xl border bg-card p-6 text-sm sm:grid-cols-2 lg:grid-cols-1">
          <Detail label={isCompany ? "CNPJ" : "CPF"}>{customer.document && formatDocument(customer.document)}</Detail>
          <Detail label="Telefone">
            {customer.phone && <a href={`tel:+55${customer.phone}`} className="underline underline-offset-4">{formatPhone(customer.phone)}</a>}
          </Detail>
          <Detail label="E-mail">
            {customer.email && <a href={`mailto:${customer.email}`} className="underline underline-offset-4">{customer.email}</a>}
          </Detail>
          <Detail label="Responsável">{customer.owner?.profile.full_name}</Detail>
          <Detail label="Cadastrado em">{formatDateTime(customer.created_at)}</Detail>
        </dl>
        <div className="grid gap-6">
          <section>
            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 className="font-medium">Negócios</h2>
              <Button variant="outline" size="sm" asChild><Link href={`/oportunidades/novo?cliente=${customer.id}`}>Novo negócio</Link></Button>
            </div>
            {customerDeals.deals.length > 0
              ? <DealList deals={customerDeals.deals} showCustomer={false} />
              : <p className="rounded-xl border border-dashed px-6 py-8 text-center text-sm text-muted-foreground">Nenhum negócio com este cliente</p>}
            {customerDeals.total > CUSTOMER_DEALS_LIMIT && (
              <p className="mt-2 text-xs text-muted-foreground">Mostrando os {CUSTOMER_DEALS_LIMIT} negócios mais recentes de {formatNumber(customerDeals.total)}.</p>
            )}
          </section>
          <RelatedActivities origin="cliente" id={customer.id} />
          <section className="rounded-xl border bg-card p-6">
            <h2 className="mb-4 font-medium">Notas</h2>
            <NoteForm customerId={customer.id} />
            {notes.length > 0 && (
              <ul className="mt-6 divide-y border-t">
                {notes.map((note) => (
                  <NoteItem
                    key={note.id} id={note.id} content={note.content} createdAt={note.created_at}
                    author={note.author?.full_name ?? "Ex-membro da equipe"}
                    canDelete={note.created_by === profile.id || can(role, "notes:delete-any")}
                  />
                ))}
              </ul>
            )}
            {total > NOTES_LIMIT && <p className="text-xs text-muted-foreground">Mostrando as {NOTES_LIMIT} notas mais recentes de {formatNumber(total)}.</p>}
          </section>
        </div>
      </div>
    </>
  )
}
