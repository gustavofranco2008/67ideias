"use client"

import { unstable_rethrow } from "next/navigation"
import { useTransition } from "react"
import { toast } from "sonner"
import type { ActionResult } from "@/types/action"

/** Executa uma Server Action fora de formulários e mostra o resultado em um aviso. */
export function useRunAction() {
  const [pending, startTransition] = useTransition()

  const run = (action: () => Promise<ActionResult>, onSuccess?: () => void) => startTransition(async () => {
    try {
      const result = await action()
      if (!result) return // A action redirecionou.
      if (!result.ok) return void toast.error(result.message)
      onSuccess?.()
      if (result.message) toast.success(result.message)
    } catch (error) {
      unstable_rethrow(error)
      toast.error("Sem conexão com o servidor. Verifique sua internet e tente de novo.")
    }
  })

  return { run, pending }
}
