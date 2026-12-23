"use client"

import { Button } from "@/components/ui/button"

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="grid min-h-[60dvh] place-items-center p-6 text-center">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Não foi possível carregar esta página</h1>
        <p className="mt-2 text-muted-foreground">Verifique sua conexão e tente de novo.</p>
        <Button className="mt-6" onClick={onRetry}>Tentar de novo</Button>
      </div>
    </div>
  )
}
