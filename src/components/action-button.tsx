"use client"

import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"
import { useHydrated } from "@/hooks/use-hydrated"
import { useRunAction } from "@/hooks/use-run-action"
import type { ActionResult } from "@/types/action"

type Props = Omit<ComponentProps<typeof Button>, "onClick" | "action"> & { action: () => Promise<ActionResult> }

/** Botão para operações reversíveis, que dispensam confirmação. */
export function ActionButton({ action, disabled, ...props }: Props) {
  const { run, pending } = useRunAction()
  const hydrated = useHydrated()
  return <Button type="button" {...props} disabled={disabled || pending || !hydrated} aria-busy={pending} onClick={() => run(action)} />
}
