"use client"

import { FormField } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { useActionForm } from "@/hooks/use-action-form"
import { createOrganization } from "../actions"
import { createOrganizationSchema } from "../schemas"

export function CreateOrganizationForm() {
  const { form, submit, pending } = useActionForm({
    schema: createOrganizationSchema, action: createOrganization, defaultValues: { name: "" },
  })
  return (
    <form method="post" onSubmit={submit} noValidate className="grid gap-5">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <FormField form={form} name="name" label="Nome da empresa" autoComplete="organization" />
      <SubmitButton pending={pending} pendingLabel="Criando empresa…" size="lg">Criar empresa</SubmitButton>
    </form>
  )
}
