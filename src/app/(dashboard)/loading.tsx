import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div role="status" aria-label="Carregando">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-8 h-80 rounded-xl" />
      <Skeleton className="mt-6 h-48 rounded-xl" />
    </div>
  )
}
