/** Remove pontuação. O CNPJ pode ter letras (formato alfanumérico da Receita Federal). */
export function normalizeDocument(value: string) {
  return value.replace(/[.\-/\s]/g, "").toUpperCase()
}

function checkDigit(values: number[], weights: number[]) {
  const rest = values.reduce((sum, value, i) => sum + value * weights[i]!, 0) % 11
  return rest < 2 ? 0 : 11 - rest
}

const isRepeated = (value: string) => /^(.)\1*$/.test(value)

export function isValidCpf(cpf: string) {
  if (!/^\d{11}$/.test(cpf) || isRepeated(cpf)) return false
  const digits = [...cpf].map(Number)
  return [9, 10].every((size) => {
    const weights = Array.from({ length: size }, (_, i) => size + 1 - i)
    return checkDigit(digits.slice(0, size), weights) === digits[size]
  })
}

export function isValidCnpj(cnpj: string) {
  if (!/^[0-9A-Z]{12}\d{2}$/.test(cnpj) || isRepeated(cnpj)) return false
  // Regra oficial: cada caractere vale o código ASCII menos 48 (dígitos mantêm o próprio valor).
  const values = [...cnpj].map((char) => char.charCodeAt(0) - 48)
  const weights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
  return [12, 13].every((size) => checkDigit(values.slice(0, size), weights.slice(13 - size)) === values[size])
}
