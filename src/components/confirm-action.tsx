"use client"

import { Loader2 } from "lucide-react"
import { useState } from "react"
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useRunAction } from "@/hooks/use-run-action"
import type { ActionResult } from "@/types/action"

type Props = {
  trigger: React.ReactNode
  title: string
  description: string
  confirmLabel: string
  action: () => Promise<ActionResult>
  /** Campos extras da confirmação. */
  children?: React.ReactNode
}

/** Confirmação obrigatória para operações destrutivas. Só fecha quando a operação termina bem. */
export function ConfirmAction({ trigger, title, description, confirmLabel, action, children }: Props) {
  const [open, setOpen] = useState(false)
  const { run, pending } = useRunAction()

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="bg-popover">
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
          <Button variant="destructive" onClick={() => run(action, () => setOpen(false))} disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}{confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
