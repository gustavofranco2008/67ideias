/** Proporção de negócios ganhos entre os encerrados; null quando nada foi encerrado. */
export function winRate(won: number, lost: number) {
  const closed = won + lost
  return closed === 0 ? null : won / closed
}
