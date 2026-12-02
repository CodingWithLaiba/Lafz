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
    <div className="flex flex-col gap-2" dir="rtl">
      {rows.map((row, r) => (
        <div
          key={r}
          className={`flex gap-2 [perspective:600px] ${shake && r === guesses.length ? 'animate-shake' : ''}`}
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
  )
}