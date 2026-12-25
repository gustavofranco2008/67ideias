import { isoToLocal } from "@/lib/utils/datetime"

const LABELS = { late: "Atrasadas", today: "Hoje", upcoming: "Próximas", undated: "Sem data" } as const
export type DueGroup = keyof typeof LABELS

export function dueGroup(dueAt: string | null, now: Date): DueGroup {
  if (!dueAt) return "undated"
  if (Date.parse(dueAt) < now.getTime()) return "late"
  return isoToLocal(dueAt).date === isoToLocal(now.toISOString()).date ? "today" : "upcoming"
}

/** Agrupa pendências pelo prazo, mantendo a ordem recebida e omitindo grupos vazios. */
export function groupByDue<T extends { due_at: string | null }>(activities: T[], now = new Date()) {
  return (Object.keys(LABELS) as DueGroup[])
    .map((group) => ({ group, label: LABELS[group], items: activities.filter(({ due_at }) => dueGroup(due_at, now) === group) }))
    .filter(({ items }) => items.length > 0)
}
