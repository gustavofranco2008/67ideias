"use client"

import { Menu } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { SidebarContent } from "./sidebar-content"

export function MobileNav(props: { organizationName: string; roleLabel: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label="Abrir menu" className="-ml-2 lg:hidden"><Menu className="size-5" /></Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-0 bg-card">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Navegação principal</SheetDescription>
        <SidebarContent {...props} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}
