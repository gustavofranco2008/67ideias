import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { AuthHeading } from "@/features/auth/components/auth-heading"
import { RequestResetForm } from "@/features/auth/components/request-reset-form"
import { getUser } from "@/features/auth/session"

export const metadata: Metadata = { title: "Recuperar senha" }

export default async function RequestResetPage() {
  if (await getUser()) redirect("/dashboard")
  return (
    <>
      <AuthHeading title="Recupere sua senha" description="Enviaremos um link para você criar uma nova." />
      <RequestResetForm />
      <p className="mt-6 text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">Voltar para o login</Link>
      </p>
    </>
  )
}
