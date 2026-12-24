import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import { requireOrganization } from "@/features/auth/session"
import { CustomerForm } from "@/features/customers/components/customer-form"
import { getOwnerOptions } from "@/features/customers/owners"
import { getCustomer } from "@/features/customers/queries"
import type { CustomerInput } from "@/features/customers/schemas"
import { canEditRecord } from "@/lib/permissions"
import { formatDocument, formatPhone } from "@/lib/utils/format"

export const metadata: Metadata = { title: "Editar cliente" }

export default async function EditCustomerPage({ params }: PageProps<"/clientes/[id]/editar">) {
  const { id } = await params
  const [{ profile, role }, customer] = await Promise.all([requireOrganization(), getCustomer(id)])
  if (!customer) notFound()
  if (!canEditRecord(role, profile.id, customer.owner_id)) redirect(`/clientes/${id}`)
  return (
    <>
      <PageHeader title="Editar cliente" />
      <CustomerForm
        customerId={customer.id}
        owners={await getOwnerOptions()}
        defaultValues={{
          type: customer.type as CustomerInput["type"],
          status: customer.status as CustomerInput["status"],
          name: customer.name,
          document: customer.document ? formatDocument(customer.document) : "",
          email: customer.email ?? "",
          phone: customer.phone ? formatPhone(customer.phone) : "",
          ownerId: customer.owner_id ?? "",
        }}
      />
    </>
  )
}
