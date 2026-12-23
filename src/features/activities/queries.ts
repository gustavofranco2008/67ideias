import "server-only"
import { createClient } from "@/lib/supabase/server"

export async function getRecentActivities(organizationId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("activities")
    .select("id, type, title, created_at, completed_at")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .limit(6)
  if (error) throw error
  return data
}
