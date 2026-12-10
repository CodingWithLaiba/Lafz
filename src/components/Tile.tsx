import type { CSSProperties } from 'react'
import type { TileState } from '../utils/evaluateGuess'

const PALETTE = {
  empty: { bg: '#1f140d', border: '#49311d', text: '#f3e6cf' },
  filled: { bg: '#c8a06a', border: '#a97d48', text: '#2a1b12' },
  correct: { bg: '#2b8259', border: '#a88a46', text: '#ffffff' },
  present: { bg: '#d99a2b', border: '#a8741b', text: '#1f1305' },
  absent: { bg: '#2e2a27', border: '#1d1a18', text: '#f3e6cf' },
}

const RAISED_SHADOW =
  'shadow-[inset_0_1px_1px_rgba(255,255,255,.28),inset_0_-4px_5px_rgba(0,0,0,.35),0_3px_5px_rgba(0,0,0,.45)]'
const EMPTY_SHADOW =
  'shadow-[inset_0_3px_7px_rgba(0,0,0,.75),inset_0_1px_2px_rgba(190,144,78,.18)]'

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
      className={`font-urdu flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-lg border-2 text-4xl sm:h-24 sm:w-24 sm:text-5xl ${look === 'empty' ? EMPTY_SHADOW : RAISED_SHADOW} ${anim}`}
    >
      <span className="leading-none">{letter}</span>
    </div>
  )
}
