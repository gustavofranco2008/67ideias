import type { Metadata } from "next"
import { AuthHeading } from "@/features/auth/components/auth-heading"
import { NewPasswordForm } from "@/features/auth/components/new-password-form"
import { requireUser } from "@/features/auth/session"

export const metadata: Metadata = { title: "Nova senha" }

export default async function NewPasswordPage() {
  await requireUser()
  return (
    <>
      <AuthHeading title="Crie uma nova senha" description="Suas sessões em outros aparelhos serão encerradas." />
      <NewPasswordForm />
    </>
  )
}
