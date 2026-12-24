/**
 * Monta um valor "contém" seguro para filtros `or()` do PostgREST.
 * Escapa os curingas do LIKE e as aspas do filtro, para que o texto digitado nunca altere a consulta.
 */
export function containsPattern(text: string) {
  const like = text.replace(/[\\%_]/g, "\\$&").replace(/\*/g, "")
  return `"%${like.replace(/[\\"]/g, "\\$&")}%"`
}
