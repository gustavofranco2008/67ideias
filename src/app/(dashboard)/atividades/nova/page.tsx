import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { ActivityForm } from "@/features/activities/components/activity-form"
import { requireOrganization } from "@/features/auth/session"
import { getCustomer, getCustomerOptions } from "@/features/customers/queries"
import { getDeal, getDealOptions } from "@/features/deals/queries"
import { getOwnerOptions } from "@/features/settings/owners"

export const metadata: Metadata = { title: "Nova atividade" }

export default async function NewActivityPage({ searchParams }: PageProps<"/atividades/nova">) {
  const { cliente, negocio } = await searchParams
  const [{ profile }, owners, deal, requestedCustomer] = await Promise.all([
    requireOrganization(), getOwnerOptions(),
    typeof negocio === "string" ? getDeal(negocio) : null,
    typeof cliente === "string" ? getCustomer(cliente) : null,
  ])
  const customer = deal?.customer ?? requestedCustomer
  const [customers, deals] = await Promise.all([getCustomerOptions(customer), getDealOptions(deal)])
  return (
    <>
      <PageHeader title="Nova atividade" />
      <ActivityForm
        origin={deal ? "negocio" : customer ? "cliente" : "lista"} customers={customers} deals={deals} owners={owners}
        defaultValues={{
          type: "task", title: "", description: "", dueDate: "", dueTime: "",
          customerId: customer?.id ?? "", dealId: deal?.id ?? "", ownerId: profile.id,
        }}
      />
    </>
  )
}
