"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** false no HTML do servidor; true quando o JavaScript da página já responde. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false)
}
