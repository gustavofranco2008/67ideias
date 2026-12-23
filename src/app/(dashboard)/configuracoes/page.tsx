import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { requireOrganization } from "@/features/auth/session"
import { OrganizationForm, ProfileForm } from "@/features/settings/components/name-form"
import { getMembers } from "@/features/settings/queries"
import { can, ROLE_LABELS } from "@/lib/permissions"

export const metadata: Metadata = { title: "Configurações" }

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t py-8 first-of-type:border-t-0 first-of-type:pt-0 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div>
        <h2 className="font-medium">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

export default async function SettingsPage() {
  const { organization, profile, role } = await requireOrganization()
  const members = await getMembers(organization.id)
  return (
    <>
      <PageHeader title="Configurações" />
      <Section title="Perfil" description={profile.email}>
        <ProfileForm fullName={profile.full_name} />
      </Section>
      <Section title="Empresa" description="O nome aparece para toda a equipe.">
        {can(role, "organization:update") ? <OrganizationForm name={organization.name} /> : (
          <p className="text-sm">{organization.name}<span className="mt-1 block text-muted-foreground">Somente proprietários e administradores podem alterar.</span></p>
        )}
      </Section>
      <Section title="Equipe" description="Convites para novos membros ainda não estão disponíveis.">
        <ul className="divide-y rounded-xl border bg-card">
          {members.map((member) => (
            <li key={member.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{member.profile.full_name}</p>
                <p className="truncate text-muted-foreground">{member.profile.email}</p>
              </div>
              <span className="shrink-0 text-muted-foreground">{ROLE_LABELS[member.role]}</span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
