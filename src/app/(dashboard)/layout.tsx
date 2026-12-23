import { MobileNav } from "@/components/navigation/mobile-nav"
import { SidebarContent } from "@/components/navigation/sidebar-content"
import { UserMenu } from "@/components/navigation/user-menu"
import { requireOrganization } from "@/features/auth/session"
import { ROLE_LABELS } from "@/lib/permissions"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { organization, profile, role } = await requireOrganization()
  const identity = { organizationName: organization.name, roleLabel: ROLE_LABELS[role] }
  return (
    <div className="min-h-dvh lg:pl-60">
      <a href="#conteudo" className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Ir para o conteúdo
      </a>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 border-r bg-card lg:block"><SidebarContent {...identity} /></aside>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur-sm sm:px-8">
        <MobileNav {...identity} />
        <p className="min-w-0 flex-1 truncate text-sm font-medium">{organization.name}</p>
        <UserMenu name={profile.full_name} email={profile.email} />
      </header>
      <main id="conteudo" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 outline-none sm:px-8">{children}</main>
    </div>
  )
}
