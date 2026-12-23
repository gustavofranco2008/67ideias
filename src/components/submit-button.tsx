"use client"

import { Loader2 } from "lucide-react"
import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"
import { useHydrated } from "@/hooks/use-hydrated"

type Props = ComponentProps<typeof Button> & { pending: boolean; pendingLabel: string }

/** Fica desativado até a página responder: um envio antes disso recarregaria o formulário vazio, sem aviso. */
export function SubmitButton({ pending, pendingLabel, children, ...props }: Props) {
  const hydrated = useHydrated()
  return (
    <Button type="submit" disabled={pending || !hydrated} {...props}>
      {pending ? <><Loader2 className="animate-spin" aria-hidden />{pendingLabel}</> : children}
    </Button>
  )
}
