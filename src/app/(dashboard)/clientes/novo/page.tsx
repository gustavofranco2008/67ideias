import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { requireOrganization } from "@/features/auth/session"
import { CustomerForm } from "@/features/customers/components/customer-form"
import { getOwnerOptions } from "@/features/customers/owners"

export const metadata: Metadata = { title: "Novo cliente" }

export default async function NewCustomerPage() {
  const { profile } = await requireOrganization()
  return (
    <>
      <PageHeader title="Novo cliente" />
      <CustomerForm
        owners={await getOwnerOptions()}
        defaultValues={{ type: "company", name: "", document: "", email: "", phone: "", status: "active", ownerId: profile.id }}
      />
    </>
  )
}
