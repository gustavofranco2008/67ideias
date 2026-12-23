"use client"

import { useState } from "react"
import { FormField } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { useActionForm } from "@/hooks/use-action-form"
import { signUp } from "../actions"
import { signUpSchema } from "../schemas"

export function SignUpForm() {
  const [sent, setSent] = useState<string>()
  const { form, submit, pending } = useActionForm({
    schema: signUpSchema, action: signUp, onSuccess: setSent,
    defaultValues: { fullName: "", companyName: "", email: "", password: "" },
  })
  if (sent) return <FormMessage tone="success">{sent}</FormMessage>
  return (
    <form method="post" onSubmit={submit} noValidate className="grid gap-5">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <FormField form={form} name="fullName" label="Seu nome" autoComplete="name" />
      <FormField form={form} name="companyName" label="Nome da empresa" autoComplete="organization" />
      <FormField form={form} name="email" label="E-mail" type="email" autoComplete="email" />
      <FormField form={form} name="password" label="Senha" type="password" autoComplete="new-password" description="Pelo menos 10 caracteres." />
      <SubmitButton pending={pending} pendingLabel="Criando conta…" size="lg">Criar conta</SubmitButton>
    </form>
  )
}
