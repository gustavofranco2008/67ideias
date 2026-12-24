import "server-only"
import { createClient } from "@/lib/supabase/server"

export async function getMembers(organizationId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("organization_members")
    .select("id, role, profile:profiles!inner(id, full_name, email)")
    .eq("organization_id", organizationId)
    .order("created_at")
  if (error) throw error
  return data
}
