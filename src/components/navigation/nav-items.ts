import {
  CalendarCheck, Filter, LayoutDashboard, Settings, Sparkles, Target, Users, type LucideIcon,
} from "lucide-react"
import type { Route } from "next"

export type NavItem = { href: Route; label: string; icon: LucideIcon }

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/oportunidades", label: "Oportunidades", icon: Target },
  { href: "/funil", label: "Funil de vendas", icon: Filter },
  { href: "/assistente-ia", label: "Assistente IA", icon: Sparkles },
  { href: "/atividades", label: "Atividades", icon: CalendarCheck },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
]
