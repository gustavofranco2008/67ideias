import { cn } from "@/lib/utils"

/** O símbolo é o próprio "67" do nome, em roxo e ciano. */
export function Logo({ className }: { className?: string }) {
  return (
    <span role="img" aria-label="67Ideias" className={cn("inline-flex items-center gap-1.5", className)}>
      <svg
        viewBox="7 9 34 29" fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"
        className="h-6 w-auto" aria-hidden
      >
        <path d="M19.5 12C13.5 16.5 10 22.5 10 28.5a6.75 6.75 0 1 0 13.5 0a6.75 6.75 0 0 0-12.6-3.3" className="stroke-purple" />
        <path d="M26 13.500H38.500L30 35" className="stroke-cyan" />
      </svg>
      <span aria-hidden className="text-lg font-semibold tracking-tight">Ideias</span>
    </span>
  )
}
