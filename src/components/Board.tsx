import { MAX_TRIES, WORD_LENGTH } from '../hooks/useGames'
import { evaluateGuess } from '../utils/evaluateGuess'
import type { TileState } from '../utils/evaluateGuess'
import Tile from './Tile'

interface Cell {
  letter?: string
  state?: TileState
}

interface Props {
  guesses: string[]
  current: string
  answer: string
  shake: boolean
}

export default function Board({ guesses, current, answer, shake }: Props) {
  const rows: Cell[][] = Array.from({ length: MAX_TRIES }, (_, r) => {
    if (r < guesses.length) {
      const states = evaluateGuess(guesses[r], answer)
      return Array.from(guesses[r]).map((letter, i) => ({ letter, state: states[i] }))
    }
    const typed = r === guesses.length ? Array.from(current) : []
    return Array.from({ length: WORD_LENGTH }, (_, i) => ({ letter: typed[i] }))
  })

  return (
    <div className="rounded-xl border border-[#a9823d] bg-[linear-gradient(110deg,#6b4426,#4a2e1a_45%,#6b4426)] p-1.5 shadow-[inset_0_1px_2px_#d5ae66,inset_0_-4px_6px_#2a170b,0_4px_8px_#090503]" dir="rtl">
      <div className="flex flex-col gap-1 rounded-lg bg-[#25221f] p-1">
        {rows.map((row, r) => (
          <div
            key={r}
            className={`flex gap-1 [perspective:600px] ${shake && r === guesses.length ? 'animate-shake' : ''}`}
          >
            {row.map((cell, i) => (
              <Tile
                key={i}
                letter={cell.letter}
                state={cell.state}
                reveal={r === guesses.length - 1}
                index={i}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
