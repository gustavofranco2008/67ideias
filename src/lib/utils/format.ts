const LOCALE = "pt-BR"
export const TIME_ZONE = "America/Sao_Paulo"

const currency = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "BRL" })
const compactCurrency = new Intl.NumberFormat(LOCALE, {
  style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1,
})
const number = new Intl.NumberFormat(LOCALE)
const percent = new Intl.NumberFormat(LOCALE, { style: "percent", maximumFractionDigits: 0 })
const dateTime = new Intl.DateTimeFormat(LOCALE, { dateStyle: "short", timeStyle: "short", timeZone: TIME_ZONE })
const decimal = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const isoDay = new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone: TIME_ZONE })
const longMonth = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric", timeZone: TIME_ZONE })
// Datas sem horário (coluna DATE) são interpretadas em UTC para não mudarem de dia.
const dateOnly = new Intl.DateTimeFormat(LOCALE, { dateStyle: "short", timeZone: "UTC" })
const shortMonth = new Intl.DateTimeFormat(LOCALE, { month: "short", timeZone: "UTC" })

export const formatCurrency = (value: number) => currency.format(value)
/** Valor sem símbolo, para preencher campos de formulário. */
export const formatDecimal = (value: number) => decimal.format(value)
export const formatCompactCurrency = (value: number) => compactCurrency.format(value)
export const formatNumber = (value: number) => number.format(value)
export const formatPercent = (ratio: number) => percent.format(ratio)
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))
export const formatDate = (isoDate: string) => dateOnly.format(new Date(`${isoDate}T00:00:00Z`))
/** Dia atual no Brasil como AAAA-MM-DD, comparável com colunas DATE. */
export const todayIso = (now = new Date()) => isoDay.format(now)
export const formatMonth = (date: Date) => longMonth.format(date)
export const formatShortMonth = (isoDate: string) => shortMonth.format(new Date(`${isoDate}T00:00:00Z`)).replace(".", "")

export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? [words[0], words.at(-1)] : [words[0]]
  return letters.map((word) => word?.[0]?.toUpperCase() ?? "").join("")
}

export function formatDocument(value: string) {
  return value.length === 11
    ? value.replace(/^(.{3})(.{3})(.{3})(.{2})$/, "$1.$2.$3-$4")
    : value.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5")
}

export const formatPhone = (digits: string) => digits.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3")
