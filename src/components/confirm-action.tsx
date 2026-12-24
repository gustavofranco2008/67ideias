"use client"

import { Loader2 } from "lucide-react"
import { unstable_rethrow } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import type { ActionResult } from "@/types/action"

type Props = {
  trigger: React.ReactNode
  title: string
  description: string
  confirmLabel: string
  action: () => Promise<ActionResult>
}

/** Confirmação obrigatória para operações destrutivas. Só fecha quando a operação termina bem. */
export function ConfirmAction({ trigger, title, description, confirmLabel, action }: Props) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  const confirm = () => startTransition(async () => {
    try {
      const result = await action()
      if (!result) return // A action redirecionou.
      if (!result.ok) return void toast.error(result.message)
      setOpen(false)
      if (result.message) toast.success(result.message)
    } catch (error) {
      unstable_rethrow(error)
      toast.error("Sem conexão com o servidor. Verifique sua internet e tente de novo.")
    }
  })

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="bg-popover">
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
          <Button variant="destructive" onClick={confirm} disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}{confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
