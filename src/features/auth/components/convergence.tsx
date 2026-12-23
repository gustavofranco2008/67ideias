const LINES = 67
const round = (value: number) => Math.round(value * 10) / 10

/** 67 linhas que convergem em uma: muitas ideias, uma venda. */
export function Convergence({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="convergence" x1="0" y1="0" x2="0" y2="800" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--purple)" stopOpacity="0" />
          <stop offset="0.45" stopColor="var(--purple)" />
          <stop offset="0.85" stopColor="var(--cyan)" />
        </linearGradient>
      </defs>
      {Array.from({ length: LINES }, (_, i) => {
        const offset = i / (LINES - 1) - 0.5
        const top = round(300 + offset * 1000)
        const middle = round(300 + offset * 420)
        return (
          <path
            key={i} d={`M${top} 0C${top} 330 ${middle} 380 300 690`} stroke="url(#convergence)"
            strokeOpacity={round(0.7 - Math.abs(offset))}
          />
        )
      })}
      <path d="M300 690V800" stroke="var(--cyan)" strokeWidth="2.5" />
    </svg>
  )
}
