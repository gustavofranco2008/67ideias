import { TIME_ZONE } from "./format"

const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE, hourCycle: "h23",
  year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
})

/** Diferença entre o relógio do Brasil e o UTC em um instante, inclusive em datas com horário de verão. */
function zoneOffset(time: number) {
  const get = Object.fromEntries(parts.formatToParts(time).map(({ type, value }) => [type, Number(value)])) as Record<string, number>
  const wall = Date.UTC(get.year!, get.month! - 1, get.day!, get.hour!, get.minute!, get.second!)
  return wall - Math.floor(time / 1000) * 1000
}

/** "2026-12-24" e "14:30" no horário do Brasil → instante ISO em UTC. */
export function localToIso(date: string, time: string) {
  const wall = Date.parse(`${date}T${time}:00Z`)
  const guess = wall - zoneOffset(wall)
  return new Date(wall - zoneOffset(guess)).toISOString()
}

/** Instante ISO → data e hora do Brasil, para preencher campos de formulário. */
export function isoToLocal(iso: string) {
  const time = Date.parse(iso)
  const [date = "", clock = ""] = new Date(time + zoneOffset(time)).toISOString().split("T")
  return { date, time: clock.slice(0, 5) }
}
