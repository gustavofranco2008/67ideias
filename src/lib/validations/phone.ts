/** Guarda só os dígitos nacionais (DDD + número); aceita o prefixo +55. */
export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "")
  return digits.length > 11 && digits.startsWith("55") ? digits.slice(2) : digits
}

export const isValidPhone = (digits: string) => /^[1-9][1-9]\d{8,9}$/.test(digits)
