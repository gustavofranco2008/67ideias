"use client"

import { useRouter } from "next/navigation"
import { startTransition, useEffect } from "react"
import { ErrorState } from "@/components/error-state"

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter()
  useEffect(() => console.error(error), [error])
  // refresh() busca os dados de novo no servidor; reset() sozinho repetiria o mesmo erro.
  return <ErrorState onRetry={() => startTransition(() => { router.refresh(); reset() })} />
}
