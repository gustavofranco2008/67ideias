import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { FormMessage } from "@/components/form-message"
import { AuthHeading } from "@/features/auth/components/auth-heading"
import { SignInForm } from "@/features/auth/components/sign-in-form"
import { getUser } from "@/features/auth/session"

export const metadata: Metadata = { title: "Entrar" }

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getUser()) redirect("/dashboard")
  const { erro } = await searchParams
  return (
    <>
      <AuthHeading title="Entre na sua conta" />
      {erro === "link" && (
        <div className="mb-5">
          <FormMessage>Este link expirou ou já foi usado. Se o e-mail já foi confirmado, basta entrar.</FormMessage>
        </div>
      )}
      <SignInForm />
      <p className="mt-6 text-sm text-muted-foreground">
        Ainda não tem conta? <Link href="/cadastro" className="font-medium text-foreground underline underline-offset-4">Criar conta</Link>
      </p>
    </>
  )
}
