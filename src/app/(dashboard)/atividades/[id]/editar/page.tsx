import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { ConfirmAction } from "@/components/confirm-action"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { deleteActivity } from "@/features/activities/actions"
import { ActivityForm } from "@/features/activities/components/activity-form"
import { getActivity } from "@/features/activities/queries"
import { originSchema } from "@/features/activities/schemas"
import type { ActivityType } from "@/features/activities/types"
import { requireOrganization } from "@/features/auth/session"
import { getCustomerOptions } from "@/features/customers/queries"
import { getDealOptions } from "@/features/deals/queries"
import { getOwnerOptions } from "@/features/settings/owners"
import { canEditRecord } from "@/lib/permissions"
import { isoToLocal } from "@/lib/utils/datetime"

export const metadata: Metadata = { title: "Editar atividade" }

export default async function EditActivityPage({ params, searchParams }: PageProps<"/atividades/[id]/editar">) {
  const [{ id }, { origem }] = await Promise.all([params, searchParams])
  const [{ profile, role }, activity] = await Promise.all([requireOrganization(), getActivity(id)])
  if (!activity) notFound()
  if (!canEditRecord(role, profile.id, activity.owner_id)) redirect("/atividades")
  const [customers, deals, owners] = await Promise.all([
    getCustomerOptions(activity.customer), getDealOptions(activity.deal), getOwnerOptions(),
  ])
  const origin = originSchema.parse(origem)
  const due = activity.due_at ? isoToLocal(activity.due_at) : { date: "", time: "" }
  return (
    <>
      <PageHeader title="Editar atividade">
        <ConfirmAction
          title={`Excluir ${activity.title}?`} description="Esta ação não pode ser desfeita." confirmLabel="Excluir atividade"
          action={deleteActivity.bind(null, activity.id, origin)}
          trigger={<Button variant="ghost" className="text-destructive hover:text-destructive">Excluir</Button>}
        />
      </PageHeader>
      <ActivityForm
        activityId={activity.id} origin={origin} customers={customers} deals={deals} owners={owners}
        defaultValues={{
          type: activity.type as ActivityType, title: activity.title, description: activity.description ?? "",
          dueDate: due.date, dueTime: due.time,
          customerId: activity.customer?.id ?? "", dealId: activity.deal?.id ?? "", ownerId: activity.owner_id ?? "",
        }}
      />
    </>
  )
}
