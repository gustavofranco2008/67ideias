import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { signOut } from "@/features/auth/actions"
import { AuthHeading } from "@/features/auth/components/auth-heading"
import { CreateOrganizationForm } from "@/features/auth/components/create-organization-form"
import { getMembership } from "@/features/auth/session"

export const metadata: Metadata = { title: "Criar empresa" }

export default async function CreateOrganizationPage() {
  if (await getMembership()) redirect("/dashboard")
  return (
    <>
      <AuthHeading title="Crie sua empresa" description="Sua conta ainda não participa de nenhuma organização." />
      <CreateOrganizationForm />
      <form action={signOut} className="mt-6">
        <Button type="submit" variant="link" className="h-auto p-0 text-muted-foreground">Sair da conta</Button>
      </form>
    </>
  )
}
