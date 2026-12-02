import type { CSSProperties } from 'react'
import type { TileState } from '../utils/evaluateGuess'

const PALETTE = {
  empty: { bg: 'transparent', border: '#2b3050', text: '#ffffff' },
  filled: { bg: '#1a1e38', border: '#6b7399', text: '#ffffff' },
  correct: { bg: '#1f9d8a', border: '#1f9d8a', text: '#ffffff' },
  present: { bg: '#e9a23b', border: '#e9a23b', text: '#1a1200' },
  absent: { bg: '#2a2f4d', border: '#2a2f4d', text: '#9aa3c7' },
}

interface Props {
  letter?: string
  state?: TileState
  reveal?: boolean
  index?: number
}

export default function Tile({ letter, state, reveal = false, index = 0 }: Props) {
  const look = state ?? (letter ? 'filled' : 'empty')
  const c = PALETTE[look]

  const style = {
    backgroundColor: c.bg,
    borderColor: c.border,
    color: c.text,
    '--to': c.bg,
    '--to-border': c.border,
    animationDelay: reveal ? `${index * 280}ms` : undefined,
  } as CSSProperties

  const anim = reveal ? 'animate-flip' : letter && !state ? 'animate-pop' : ''

  return (
    <div
      style={style}
      className={`font-urdu flex h-16 w-16 items-center justify-center rounded-xl border-2 text-3xl shadow-lg sm:h-20 sm:w-20 ${anim}`}
    >
      <span className="leading-none">{letter}</span>
    </div>
  )
}