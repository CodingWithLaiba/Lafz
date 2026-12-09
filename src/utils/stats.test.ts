import { describe, it, expect } from 'vitest'
import { EMPTY_STATS, recordGame } from './stats'

describe('recordGame', () => {
  it('records a first win', () => {
    const s = recordGame(EMPTY_STATS, 10, true, 3)
    expect(s).toMatchObject({ played: 1, wins: 1, currentStreak: 1, maxStreak: 1 })
    expect(s.distribution[2]).toBe(1)
  })

  it('extends the streak on consecutive days', () => {
    const s = recordGame(recordGame(EMPTY_STATS, 10, true, 3), 11, true, 2)
    expect(s.currentStreak).toBe(2)
    expect(s.maxStreak).toBe(2)
  })

  it('resets the streak after a missed day', () => {
    const s = recordGame(recordGame(EMPTY_STATS, 10, true, 3), 12, true, 4)
    expect(s.currentStreak).toBe(1)
  })

  it('resets the streak on a loss but keeps the best', () => {
    const s = recordGame(recordGame(EMPTY_STATS, 10, true, 3), 11, false, 6)
    expect(s.currentStreak).toBe(0)
    expect(s.maxStreak).toBe(1)
    expect(s.played).toBe(2)
  })

  it('ignores a second result for the same day', () => {
    const once = recordGame(EMPTY_STATS, 10, true, 3)
    expect(recordGame(once, 10, true, 1)).toEqual(once)
  })
})