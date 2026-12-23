import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { AuthHeading } from "@/features/auth/components/auth-heading"
import { SignUpForm } from "@/features/auth/components/sign-up-form"
import { getUser } from "@/features/auth/session"

export const metadata: Metadata = { title: "Criar conta" }

export default async function SignUpPage() {
  if (await getUser()) redirect("/dashboard")
  return (
    <>
      <AuthHeading title="Crie a conta da sua empresa" description="Você será o proprietário da organização." />
      <SignUpForm />
      <p className="mt-6 text-sm text-muted-foreground">
        Já tem conta? <Link href="/login" className="font-medium text-foreground underline underline-offset-4">Entrar</Link>
      </p>
    </>
  )
}
