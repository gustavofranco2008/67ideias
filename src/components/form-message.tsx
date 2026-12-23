import { CircleAlert, CircleCheck } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function FormMessage({ children, tone = "error" }: { children?: React.ReactNode; tone?: "error" | "success" }) {
  if (!children) return null
  const Icon = tone === "error" ? CircleAlert : CircleCheck
  return (
    <Alert role={tone === "error" ? "alert" : "status"} variant={tone === "error" ? "destructive" : "default"}>
      <Icon aria-hidden className={tone === "success" ? "text-cyan" : undefined} />
      <AlertDescription className="text-foreground">{children}</AlertDescription>
    </Alert>
  )
}
