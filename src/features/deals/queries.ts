import "server-only"
import { createClient } from "@/lib/supabase/server"

export async function getDashboardMetrics(organizationId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("dashboard_metrics", { p_organization_id: organizationId }).single()
  if (error) throw error
  return data
}

export async function getMonthlySales(organizationId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("dashboard_monthly_sales", { p_organization_id: organizationId })
  if (error) throw error
  return data
}
