import { KEY_ROWS } from '../data/keys'
import type { TileState } from '../utils/evaluateGuess'

const keyLooks = {
  idle: 'bg-[#232848] hover:bg-[#2d3358]',
  correct: 'bg-[#1f9d8a]',
  present: 'bg-[#e9a23b] !text-[#1a1200]',
  absent: 'bg-[#14172b] !text-slate-600',
}

interface Props {
  letterStates: Record<string, TileState>
  onLetter: (ch: string) => void
  onEnter: () => void
  onBackspace: () => void
}

export default function Keyboard({ letterStates, onLetter, onEnter, onBackspace }: Props) {
  const base =
    'font-urdu flex h-12 flex-1 select-none items-center justify-center rounded-lg text-lg leading-none text-white transition active:scale-95'

  return (
    <div dir="rtl" className="w-full space-y-2">
      {KEY_ROWS.map((row, r) => (
        <div key={r} className="flex justify-center gap-1.5">
          {r === KEY_ROWS.length - 1 && (
            <button className={`${base} flex-[1.6] bg-emerald-700`} onClick={onEnter}>
              ✓
            </button>
          )}
          {row.map((ch) => (
            <button
              key={ch}
              className={`${base} ${keyLooks[letterStates[ch] ?? 'idle']}`}
              onClick={() => onLetter(ch)}
            >
              {ch}
            </button>
          ))}
          {r === KEY_ROWS.length - 1 && (
            <button className={`${base} flex-[1.6] bg-slate-700`} onClick={onBackspace}>
              ⌫
            </button>
          )}
        </div>
      ))}
    </div>
  )
}