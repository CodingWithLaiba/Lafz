import { KEY_ROWS } from '../data/keys'
import type { TileState } from '../utils/evaluateGuess'

const keyLooks = {
  idle: 'border-[#694727] bg-gradient-to-b from-[#694526] to-[#392416] text-[#f3e6cf] hover:from-[#79542f]',
  correct: 'border-[#a88a46] bg-[#2b8259] text-white',
  present: 'border-[#a8741b] bg-[#d99a2b] !text-[#1f1305]',
  absent: 'border-[#171412] bg-[#211d1a] !text-[#a89f94]',
}

interface Props {
  letterStates: Record<string, TileState>
  onLetter: (ch: string) => void
  onEnter: () => void
  onBackspace: () => void
}

export default function Keyboard({ letterStates, onLetter, onEnter, onBackspace }: Props) {
  const base =
    'font-urdu flex h-14 min-w-0 flex-1 select-none items-center justify-center rounded-md border text-2xl leading-none shadow-[inset_0_1px_1px_rgba(255,255,255,.22),inset_0_-3px_4px_rgba(0,0,0,.38),0_2px_3px_rgba(0,0,0,.5)] transition active:scale-95'

  return (
    <div dir="rtl" className="w-full rounded-xl border border-[#79552f] bg-[linear-gradient(105deg,#3b2517,#28190f_50%,#3b2517)] p-1 shadow-[inset_0_3px_8px_#130b06,0_3px_7px_#090503] sm:p-1">
      <div className="space-y-1">
        {KEY_ROWS.map((row, r) => (
          <div key={r} className="flex justify-center gap-1">
            {r === KEY_ROWS.length - 1 && (
              <button className={`${base} flex-[1.6] border-[#1f6a47] bg-gradient-to-b from-[#57a779] to-[#236447] text-white`} onClick={onEnter}>
                {'\u2713'}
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
              <button className={`${base} flex-[1.6] border-[#a8741b] bg-gradient-to-b from-[#c39748] to-[#79551f] text-[#1f1305]`} onClick={onBackspace}>
                {'\u232B'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
