import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { requireOrganization } from "@/features/auth/session"
import { getCustomer } from "@/features/customers/queries"
import { DealForm } from "@/features/deals/components/deal-form"
import { getCustomerOptions, getStages } from "@/features/deals/queries"
import { getOwnerOptions } from "@/features/settings/owners"

export const metadata: Metadata = { title: "Novo negócio" }

export default async function NewDealPage({ searchParams }: PageProps<"/oportunidades/novo">) {
  const { cliente } = await searchParams
  const [{ profile }, stages, owners, customer] = await Promise.all([
    requireOrganization(), getStages(), getOwnerOptions(), typeof cliente === "string" ? getCustomer(cliente) : null,
  ])
  return (
    <>
      <PageHeader title="Novo negócio" />
      <DealForm
        customers={await getCustomerOptions(customer)} owners={owners}
        stages={stages.map(({ id, name }) => ({ value: id, label: name }))}
        defaultValues={{
          title: "", value: "", customerId: customer?.id ?? "", stageId: stages[0]?.id ?? "", ownerId: profile.id, expectedCloseDate: "",
        }}
      />
    </>
  )
}
