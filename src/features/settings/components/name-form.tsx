"use client"

import { toast } from "sonner"
import { FormField } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { useActionForm } from "@/hooks/use-action-form"
import { updateOrganization, updateProfile } from "../actions"
import { organizationSchema, profileSchema } from "../schemas"

const notify = (message?: string) => { if (message) toast.success(message) }

export function ProfileForm({ fullName }: { fullName: string }) {
  const { form, submit, pending } = useActionForm({
    schema: profileSchema, action: updateProfile, defaultValues: { fullName }, onSuccess: notify,
  })
  return (
    <form method="post" onSubmit={submit} noValidate className="grid max-w-sm gap-4">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <FormField form={form} name="fullName" label="Seu nome" autoComplete="name" />
      <SubmitButton pending={pending} pendingLabel="Salvando…" className="justify-self-start">Salvar nome</SubmitButton>
    </form>
  )
}

export function OrganizationForm({ name }: { name: string }) {
  const { form, submit, pending } = useActionForm({
    schema: organizationSchema, action: updateOrganization, defaultValues: { name }, onSuccess: notify,
  })
  return (
    <form method="post" onSubmit={submit} noValidate className="grid max-w-sm gap-4">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <FormField form={form} name="name" label="Nome da empresa" autoComplete="organization" />
      <SubmitButton pending={pending} pendingLabel="Salvando…" className="justify-self-start">Salvar empresa</SubmitButton>
    </form>
  )
}
