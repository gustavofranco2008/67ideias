import type { LucideIcon } from "lucide-react"
import { PageHeader } from "@/components/page-header"

type Props = { title: string; icon: LucideIcon; summary: string; capabilities: string[] }

/** Estado vazio dos módulos ainda não implementados. Sem ações, porque nenhuma existe ainda. */
export function UpcomingModule({ title, icon: Icon, summary, capabilities }: Props) {
  return (
    <>
      <PageHeader title={title} />
      <section className="rounded-xl border bg-card px-6 py-12 duration-500 animate-in fade-in sm:px-12 sm:py-16">
        <Icon aria-hidden className="size-8 text-cyan" strokeWidth={1.5} />
        <h2 className="mt-6 max-w-lg text-xl font-semibold tracking-tight">{summary}</h2>
        <p className="mt-2 text-sm text-muted-foreground">Este módulo ainda está em desenvolvimento. Quando estiver pronto, você poderá:</p>
        <ul className="mt-6 grid max-w-2xl gap-3 text-sm">
          {capabilities.map((item) => (
            <li key={item} className="border-l-2 border-primary pl-4">{item}</li>
          ))}
        </ul>
      </section>
    </>
  )
}
