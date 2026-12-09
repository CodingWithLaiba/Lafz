export interface Stats {
  played: number
  wins: number
  currentStreak: number
  maxStreak: number
  distribution: number[] // index 0 to 5 = won in 1 to 6 guesses
  lastPlayedDay: number | null
  lastWinDay: number | null
}

export const EMPTY_STATS: Stats = {
  played: 0,
  wins: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0],
  lastPlayedDay: null,
  lastWinDay: null,
}

const STATS_KEY = 'lafz-stats'

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STATS_KEY)
    if (!raw) return EMPTY_STATS
    return { ...EMPTY_STATS, ...(JSON.parse(raw) as Partial<Stats>) }
  } catch {
    return EMPTY_STATS
  }
}

export function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  } catch {
    /* storage unavailable, ignore */
  }
}

// Returns new stats after a finished daily game. One result per day only.
export function recordGame(stats: Stats, day: number, won: boolean, guessCount: number): Stats {
  if (stats.lastPlayedDay === day) return stats

  const distribution = [...stats.distribution]
  let currentStreak = 0
  let lastWinDay = stats.lastWinDay

  if (won) {
    distribution[guessCount - 1] += 1
    currentStreak = stats.lastWinDay === day - 1 ? stats.currentStreak + 1 : 1
    lastWinDay = day
  }

  return {
    played: stats.played + 1,
    wins: stats.wins + (won ? 1 : 0),
    currentStreak,
    maxStreak: Math.max(stats.maxStreak, currentStreak),
    distribution,
    lastPlayedDay: day,
    lastWinDay,
  }
}

// A streak is only alive if you won yesterday or today
export function displayStreak(stats: Stats, day: number): number {
  return stats.lastWinDay !== null && stats.lastWinDay >= day - 1 ? stats.currentStreak : 0
}