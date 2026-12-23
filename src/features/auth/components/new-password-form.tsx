"use client"

import { FormField } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { useActionForm } from "@/hooks/use-action-form"
import { updatePassword } from "../actions"
import { newPasswordSchema } from "../schemas"

export function NewPasswordForm() {
  const { form, submit, pending } = useActionForm({
    schema: newPasswordSchema, action: updatePassword, defaultValues: { password: "", confirmation: "" },
  })
  return (
    <form method="post" onSubmit={submit} noValidate className="grid gap-5">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <FormField form={form} name="password" label="Nova senha" type="password" autoComplete="new-password" description="Pelo menos 10 caracteres." />
      <FormField form={form} name="confirmation" label="Repita a nova senha" type="password" autoComplete="new-password" />
      <SubmitButton pending={pending} pendingLabel="Salvando…" size="lg">Salvar nova senha</SubmitButton>
    </form>
  )
}
