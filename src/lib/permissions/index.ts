import type { Database } from "@/types/database"

export type OrgRole = Database["public"]["Enums"]["org_role"]

export const ROLE_LABELS: Record<OrgRole, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  manager: "Gestor",
  seller: "Vendedor",
}

/** Espelha as políticas RLS para ajustar a interface. A decisão final é sempre do banco. */
const PERMISSIONS = {
  "organization:update": ["owner", "admin"],
  "members:manage": ["owner", "admin"],
  "billing:view": ["owner", "admin"],
  "pipelines:manage": ["owner", "admin", "manager"],
  "records:manage-all": ["owner", "admin", "manager"],
} as const satisfies Record<string, readonly OrgRole[]>

export type Permission = keyof typeof PERMISSIONS

export function can(role: OrgRole, permission: Permission) {
  return (PERMISSIONS[permission] as readonly OrgRole[]).includes(role)
}
