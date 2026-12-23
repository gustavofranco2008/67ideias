import { Logo } from "@/components/navigation/logo"
import { Convergence } from "@/features/auth/components/convergence"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10 duration-500 animate-in fade-in">
          {children}
        </div>
      </main>
      <aside className="relative hidden overflow-hidden border-l bg-card lg:block">
        <Convergence className="absolute inset-0 size-full" />
        <p className="absolute inset-x-12 top-12 max-w-md text-4xl leading-tight font-semibold tracking-tight text-balance">
          Muitas oportunidades. Um caminho claro até a venda.
        </p>
      </aside>
    </div>
  )
}
