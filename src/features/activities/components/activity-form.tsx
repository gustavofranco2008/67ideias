"use client"

import Link from "next/link"
import { FormField, FormSelect, FormTextarea } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { Button } from "@/components/ui/button"
import { useActionForm } from "@/hooks/use-action-form"
import { createActivity, updateActivity } from "../actions"
import { activitySchema, originUrl, type ActivityInput, type ActivityOrigin } from "../schemas"
import { ACTIVITY_TYPE_INFO, ACTIVITY_TYPES } from "../types"

type Option = { value: string; label: string }
type Options = { options: Option[]; truncated: boolean }
type Props = {
  activityId?: string
  origin: ActivityOrigin
  defaultValues: ActivityInput
  customers: Options
  deals: Options
  /** Ausente quando o usuário não pode escolher o responsável. */
  owners?: Option[]
}

const TRUNCATED = "A lista mostra os primeiros 1.000. Para os demais, comece pela página do registro."

export function ActivityForm({ activityId, origin, defaultValues, customers, deals, owners }: Props) {
  const { form, submit, pending } = useActionForm({
    schema: activitySchema,
    action: activityId ? updateActivity.bind(null, activityId, origin) : createActivity.bind(null, origin),
    defaultValues,
  })
  return (
    <form method="post" onSubmit={submit} noValidate className="max-w-2xl rounded-xl border bg-card p-5 sm:p-8">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <div className="mt-1 grid items-start gap-5 sm:grid-cols-2">
        <FormSelect form={form} name="type" label="Tipo" options={ACTIVITY_TYPES.map((value) => ({ value, label: ACTIVITY_TYPE_INFO[value].label }))} />
        <FormField form={form} name="title" label="O que fazer" placeholder="Ex.: Ligar para confirmar a proposta" autoComplete="off" />
        <FormField form={form} name="dueDate" label="Data (opcional)" type="date" />
        <FormField form={form} name="dueTime" label="Hora" type="time" />
        <FormSelect
          form={form} name="customerId" label="Cliente (opcional)" options={[{ value: "", label: "Sem cliente" }, ...customers.options]}
          description={customers.truncated ? TRUNCATED : undefined}
        />
        <FormSelect
          form={form} name="dealId" label="Negócio (opcional)" options={[{ value: "", label: "Sem negócio" }, ...deals.options]}
          description={deals.truncated ? TRUNCATED : undefined}
        />
        {owners && <FormSelect form={form} name="ownerId" label="Responsável" options={[{ value: "", label: "Sem responsável" }, ...owners]} />}
        <div className="sm:col-span-2"><FormTextarea form={form} name="description" label="Detalhes (opcional)" rows={3} /></div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <SubmitButton pending={pending} pendingLabel="Salvando…">{activityId ? "Salvar atividade" : "Cadastrar atividade"}</SubmitButton>
        <Button variant="ghost" asChild><Link href={originUrl(origin, defaultValues)}>Cancelar</Link></Button>
      </div>
    </form>
  )
}
