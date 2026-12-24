"use client"

import Link from "next/link"
import { useWatch } from "react-hook-form"
import { FormField, FormSelect } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { Button } from "@/components/ui/button"
import { useActionForm } from "@/hooks/use-action-form"
import { createCustomer, updateCustomer } from "../actions"
import { customerSchema, type CustomerInput } from "../schemas"

type Props = {
  customerId?: string
  defaultValues: CustomerInput
  /** Ausente quando o usuário não pode escolher o responsável. */
  owners?: { value: string; label: string }[]
}

export function CustomerForm({ customerId, defaultValues, owners }: Props) {
  const { form, submit, pending } = useActionForm({
    schema: customerSchema,
    action: customerId ? updateCustomer.bind(null, customerId) : createCustomer,
    defaultValues,
  })
  const isCompany = useWatch({ control: form.control, name: "type" }) === "company"

  return (
    <form method="post" onSubmit={submit} noValidate className="max-w-2xl rounded-xl border bg-card p-5 sm:p-8">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <div className="mt-1 grid items-start gap-5 sm:grid-cols-2">
        <FormSelect
          form={form} name="type" label="Tipo"
          options={[{ value: "company", label: "Empresa" }, { value: "person", label: "Pessoa física" }]}
        />
        <FormSelect
          form={form} name="status" label="Situação"
          options={[{ value: "active", label: "Ativo" }, { value: "inactive", label: "Inativo" }]}
        />
        <div className="sm:col-span-2">
          <FormField form={form} name="name" label={isCompany ? "Nome da empresa" : "Nome completo"} autoComplete="off" />
        </div>
        <FormField form={form} name="document" label={isCompany ? "CNPJ (opcional)" : "CPF (opcional)"} inputMode={isCompany ? "text" : "numeric"} autoComplete="off" autoCapitalize="characters" />
        <FormField form={form} name="phone" label="Telefone com DDD (opcional)" type="tel" autoComplete="off" />
        <div className={owners ? undefined : "sm:col-span-2"}>
          <FormField form={form} name="email" label="E-mail (opcional)" type="email" autoComplete="off" />
        </div>
        {owners && <FormSelect form={form} name="ownerId" label="Responsável" options={[{ value: "", label: "Sem responsável" }, ...owners]} />}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <SubmitButton pending={pending} pendingLabel="Salvando…">{customerId ? "Salvar cliente" : "Cadastrar cliente"}</SubmitButton>
        <Button variant="ghost" asChild><Link href={customerId ? `/clientes/${customerId}` : "/clientes"}>Cancelar</Link></Button>
      </div>
    </form>
  )
}
