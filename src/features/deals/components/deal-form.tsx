"use client"

import Link from "next/link"
import { FormField, FormSelect } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { Button } from "@/components/ui/button"
import { useActionForm } from "@/hooks/use-action-form"
import { createDeal, updateDeal } from "../actions"
import { dealSchema, type DealInput } from "../schemas"

type Option = { value: string; label: string }
type Props = {
  dealId?: string
  defaultValues: DealInput
  customers: { options: Option[]; truncated: boolean }
  /** Ausente na edição: a etapa muda na página do negócio ou no funil. */
  stages?: Option[]
  /** Ausente quando o usuário não pode escolher o responsável. */
  owners?: Option[]
}

export function DealForm({ dealId, defaultValues, customers, stages, owners }: Props) {
  const { form, submit, pending } = useActionForm({
    schema: dealSchema, action: dealId ? updateDeal.bind(null, dealId) : createDeal, defaultValues,
  })
  return (
    <form method="post" onSubmit={submit} noValidate className="max-w-2xl rounded-xl border bg-card p-5 sm:p-8">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <div className="mt-1 grid items-start gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField form={form} name="title" label="Título" placeholder="Ex.: Contrato anual de manutenção" autoComplete="off" />
        </div>
        <FormSelect
          form={form} name="customerId" label="Cliente (opcional)" options={[{ value: "", label: "Sem cliente" }, ...customers.options]}
          description={customers.truncated ? "A lista mostra os primeiros 1.000. Para os demais, comece pela página do cliente." : undefined}
        />
        <FormField form={form} name="value" label="Valor em reais" placeholder="0,00" inputMode="decimal" autoComplete="off" />
        {stages && <FormSelect form={form} name="stageId" label="Etapa" options={stages} />}
        <FormField form={form} name="expectedCloseDate" label="Previsão de fechamento (opcional)" type="date" />
        {owners && <FormSelect form={form} name="ownerId" label="Responsável" options={[{ value: "", label: "Sem responsável" }, ...owners]} />}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <SubmitButton pending={pending} pendingLabel="Salvando…">{dealId ? "Salvar negócio" : "Cadastrar negócio"}</SubmitButton>
        <Button variant="ghost" asChild><Link href={dealId ? `/oportunidades/${dealId}` : "/oportunidades"}>Cancelar</Link></Button>
      </div>
    </form>
  )
}
