import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import { requireOrganization } from "@/features/auth/session"
import { getCustomerOptions } from "@/features/customers/queries"
import { DealForm } from "@/features/deals/components/deal-form"
import { getDeal } from "@/features/deals/queries"
import { getOwnerOptions } from "@/features/settings/owners"
import { canEditRecord } from "@/lib/permissions"
import { formatDecimal } from "@/lib/utils/format"

export const metadata: Metadata = { title: "Editar negócio" }

export default async function EditDealPage({ params }: PageProps<"/oportunidades/[id]/editar">) {
  const { id } = await params
  const [{ profile, role }, deal] = await Promise.all([requireOrganization(), getDeal(id)])
  if (!deal) notFound()
  if (!canEditRecord(role, profile.id, deal.owner_id)) redirect(`/oportunidades/${id}`)
  const [customers, owners] = await Promise.all([getCustomerOptions(deal.customer), getOwnerOptions()])
  return (
    <>
      <PageHeader title="Editar negócio" />
      <DealForm
        dealId={deal.id} customers={customers} owners={owners}
        defaultValues={{
          title: deal.title, value: formatDecimal(deal.value), customerId: deal.customer?.id ?? "", stageId: deal.stage_id,
          ownerId: deal.owner_id ?? "", expectedCloseDate: deal.expected_close_date ?? "",
        }}
      />
    </>
  )
}
