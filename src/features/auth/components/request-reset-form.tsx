"use client"

import { useState } from "react"
import { FormField } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { useActionForm } from "@/hooks/use-action-form"
import { requestPasswordReset } from "../actions"
import { requestResetSchema } from "../schemas"

export function RequestResetForm() {
  const [sent, setSent] = useState<string>()
  const { form, submit, pending } = useActionForm({
    schema: requestResetSchema, action: requestPasswordReset, onSuccess: setSent, defaultValues: { email: "" },
  })
  if (sent) return <FormMessage tone="success">{sent}</FormMessage>
  return (
    <form method="post" onSubmit={submit} noValidate className="grid gap-5">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <FormField form={form} name="email" label="E-mail" type="email" autoComplete="email" />
      <SubmitButton pending={pending} pendingLabel="Enviando…" size="lg">Enviar link</SubmitButton>
    </form>
  )
}
