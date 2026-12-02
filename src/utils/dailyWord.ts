import { WORDS } from '../data/words'

const MS_PER_DAY = 86_400_000

function dayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / MS_PER_DAY)
}

// Day 0 of the game. Change this to your real launch date.
const START_DAY = dayNumber(new Date(2026, 11, 1))

export function getDayIndex(date: Date = new Date()): number {
  return dayNumber(date) - START_DAY
}

export function getDailyWord(date: Date = new Date()): string {
  const i = getDayIndex(date)
  return WORDS[((i % WORDS.length) + WORDS.length) % WORDS.length]
}