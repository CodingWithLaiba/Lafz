import { evaluateGuess } from './evaluateGuess'
import type { TileState } from './evaluateGuess'

const EMOJI: Record<TileState, string> = {
  correct: '🟩',
  present: '🟨',
  absent: '⬛',
}

export function buildShareText(
  guesses: string[],
  answer: string,
  dayIndex: number,
  won: boolean,
  maxTries: number,
  url: string,
): string {
  const score = won ? `${guesses.length}/${maxTries}` : `X/${maxTries}`
  const grid = guesses
    .map((g) => evaluateGuess(g, answer).map((s) => EMOJI[s]).join(''))
    .join('\n')
  return `لفظ #${dayIndex + 1} ${score}\n\n${grid}\n\n${url}`
}

// On phones this opens the share sheet (WhatsApp etc). On desktop it copies.
export async function shareResult(text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) {
      await navigator.share({ text })
      return 'shared'
    }
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}