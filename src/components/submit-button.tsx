import { Loader2 } from "lucide-react"
import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"

type Props = ComponentProps<typeof Button> & { pending: boolean; pendingLabel: string }

export function SubmitButton({ pending, pendingLabel, children, ...props }: Props) {
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? <><Loader2 className="animate-spin" aria-hidden />{pendingLabel}</> : children}
    </Button>
  )
}
