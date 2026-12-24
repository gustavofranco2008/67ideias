import "server-only"
import { requireOrganization } from "@/features/auth/session"
import { getMembers } from "@/features/settings/queries"
import { can } from "@/lib/permissions"

/** Opções de responsável, ou undefined para quem só pode cadastrar em seu próprio nome. */
export async function getOwnerOptions() {
  const { organization, role } = await requireOrganization()
  if (!can(role, "records:manage-all")) return undefined
  const members = await getMembers(organization.id)
  return members.map(({ profile }) => ({ value: profile.id, label: profile.full_name }))
}
