"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Logo } from "./logo"
import { NAV_ITEMS } from "./nav-items"

type Props = { organizationName: string; roleLabel: string; onNavigate?: () => void }

export function SidebarContent({ organizationName, roleLabel, onNavigate }: Props) {
  const pathname = usePathname()
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5"><Logo /></div>
      <nav aria-label="Principal" className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="grid gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`)
            return (
              <li key={href}>
                <Link
                  href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-10 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors",
                    "outline-none hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                    active && "bg-accent font-medium text-foreground",
                  )}
                >
                  <Icon aria-hidden className={cn("size-4.5 shrink-0", active && "text-cyan")} />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="border-t px-5 py-4">
        <p className="truncate text-sm font-medium" title={organizationName}>{organizationName}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{roleLabel}</p>
      </div>
    </div>
  )
}
