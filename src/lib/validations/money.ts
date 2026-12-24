/**
 * Converte um valor digitado em reais para o formato decimal do banco ("1234.56"); null se inválido.
 * Aceita "1.234,56", "1234,5", "R$ 1.500" e o próprio formato decimal, para que o servidor possa validar de novo.
 */
export function parseMoney(text: string) {
  const value = text.replace(/R\$|\s/g, "")
  let decimal: string
  if (/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(value)) decimal = value.replace(/\./g, "").replace(",", ".")
  else if (/^\d+\.\d{1,2}$/.test(value)) decimal = value
  else return null
  const [whole = "", cents = ""] = decimal.split(".")
  const integer = whole.replace(/^0+(?=\d)/, "")
  return integer.length > 12 ? null : `${integer}.${cents.padEnd(2, "0")}`
}

/** Soma em centavos inteiros, sem erro de ponto flutuante. */
export const sumMoney = (values: number[]) => values.reduce((total, value) => total + Math.round(value * 100), 0) / 100
