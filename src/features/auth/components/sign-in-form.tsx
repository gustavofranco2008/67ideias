"use client"

import Link from "next/link"
import { FormField } from "@/components/form-field"
import { FormMessage } from "@/components/form-message"
import { SubmitButton } from "@/components/submit-button"
import { useActionForm } from "@/hooks/use-action-form"
import { signIn } from "../actions"
import { signInSchema } from "../schemas"

export function SignInForm() {
  const { form, submit, pending } = useActionForm({
    schema: signInSchema, action: signIn, defaultValues: { email: "", password: "" },
  })
  // method="post": se o JavaScript ainda não carregou, a senha não vai parar na URL.
  return (
    <form method="post" onSubmit={submit} noValidate className="grid gap-5">
      <FormMessage>{form.formState.errors.root?.message}</FormMessage>
      <FormField form={form} name="email" label="E-mail" type="email" autoComplete="email" />
      <FormField form={form} name="password" label="Senha" type="password" autoComplete="current-password" />
      <Link href="/recuperar-senha" className="-mt-2 justify-self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Esqueci minha senha
      </Link>
      <SubmitButton pending={pending} pendingLabel="Entrando…" size="lg">Entrar</SubmitButton>
    </form>
  )
}
