// Written by the CODING AI that wrote src/dailyLoss.ts, in the same session, by reading its own code.
// This is a typical example of what AI coding tools produce when asked to "add tests for this code":
// reasonable tests, all passing, running through every line. They check that the code does what it does.
import { describe, expect, it } from 'vitest'
import {
  type Account,
  MAX_DAILY_LOSS_PCT,
  checkDailyLoss,
  equityAt,
  maxDailyLoss,
  referenceBalance,
  tradingDay,
} from '../../src/dailyLoss'

const account = (overrides: Partial<Account> = {}): Account => ({
  initialBalance: 100_000,
  closedTrades: [],
  openPositions: [],
  ...overrides,
})

describe('tradingDay', () => {
  it('returns the trading day for a timestamp', () => {
    expect(tradingDay('2026-01-15T10:00:00Z')).toBe('2026-01-15')
  })

  it('returns a YYYY-MM-DD string', () => {
    expect(tradingDay('2026-02-03T08:30:00Z')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('maxDailyLoss', () => {
  it('uses the configured percentage', () => {
    expect(maxDailyLoss(100_000)).toBe(100_000 * MAX_DAILY_LOSS_PCT)
  })
})

describe('referenceBalance', () => {
  it('adds trades closed before the day', () => {
    const acc = account({
      closedTrades: [
        { closedAt: '2026-01-14T12:00:00Z', profit: 1_000 },
        { closedAt: '2026-01-15T12:00:00Z', profit: -500 },
      ],
    })
    const day = tradingDay('2026-01-15T15:00:00Z')
    const expected =
      acc.initialBalance +
      acc.closedTrades.filter((t) => tradingDay(t.closedAt) < day).reduce((s, t) => s + t.profit, 0)
    expect(referenceBalance(acc, day)).toBe(expected)
  })
})

describe('equityAt', () => {
  it('includes closed trades and floating profit', () => {
    const acc = account({
      closedTrades: [{ closedAt: '2026-01-15T09:00:00Z', profit: -1_000 }],
      openPositions: [{ floatingProfit: -500 }],
    })
    expect(equityAt(acc, '2026-01-15T10:00:00Z')).toBe(98_500)
  })
})

describe('checkDailyLoss', () => {
  it('flags a breach when the loss is over the limit', () => {
    const acc = account({ closedTrades: [{ closedAt: '2026-01-15T09:00:00Z', profit: -6_000 }] })
    const result = checkDailyLoss(acc, '2026-01-15T10:00:00Z')
    expect(result.breached).toBe(true)
    expect(result.loss).toBeGreaterThan(result.limit)
  })

  it('does not flag a breach when the loss is under the limit', () => {
    const acc = account({ closedTrades: [{ closedAt: '2026-01-15T09:00:00Z', profit: -1_000 }] })
    const result = checkDailyLoss(acc, '2026-01-15T10:00:00Z')
    expect(result.breached).toBe(false)
  })

  it('returns all result fields', () => {
    const result = checkDailyLoss(account(), '2026-01-15T10:00:00Z')
    expect(result).toHaveProperty('tradingDay')
    expect(result).toHaveProperty('referenceBalance')
    expect(result).toHaveProperty('equity')
    expect(result).toHaveProperty('limit')
  })
})
