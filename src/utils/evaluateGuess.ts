export type TileState = 'correct' | 'present' | 'absent'

export function evaluateGuess(guess: string, answer: string): TileState[] {
  const g = Array.from(guess)
  const a = Array.from(answer)
  const result = new Array<TileState>(g.length).fill('absent')
  const remaining: Record<string, number> = {}

  // Pass 1: exact matches, and count the answer letters left unmatched
  g.forEach((ch, i) => {
    if (ch === a[i]) result[i] = 'correct'
    else remaining[a[i]] = (remaining[a[i]] ?? 0) + 1
  })

  // Pass 2: right letter, wrong position
  g.forEach((ch, i) => {
    if (result[i] === 'correct') return
    if ((remaining[ch] ?? 0) > 0) {
      result[i] = 'present'
      remaining[ch]--
    }
  })

  return result
}