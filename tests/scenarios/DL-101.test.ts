// Written by a SEPARATE test agent (session C) from the APPROVED scenarios in scenarios/DL-101.md.
// Rules it followed (.agents/skills/tests-from-scenarios/SKILL.md):
//  - Every expected value is copied from the scenario, never computed by calling the code under test.
//  - Each test title starts with the scenario ID, so `--grep "B1:"` runs exactly one scenario.
//  - A test that fails because the product is wrong stays failing until the product is fixed.
import { describe, expect, it } from 'vitest'
import { type Account, checkDailyLoss } from '../../src/dailyLoss'

const INITIAL = 100_000

const account = (closedTrades: Account['closedTrades'], floating: number[] = []): Account => ({
  initialBalance: INITIAL,
  closedTrades,
  openPositions: floating.map((floatingProfit) => ({ floatingProfit })),
})

describe('A · The limit (winter time)', () => {
  it('A1: loss below the limit is not a breach', () => {
    const r = checkDailyLoss(account([{ closedAt: '2026-01-15T09:00:00Z', profit: -4_999 }]), '2026-01-15T10:00:00Z')
    expect(r.referenceBalance).toBe(100_000)
    expect(r.equity).toBe(95_001)
    expect(r.loss).toBe(4_999)
    expect(r.breached).toBe(false)
  })

  it('A2: loss exactly at the limit is a breach', () => {
    const r = checkDailyLoss(account([{ closedAt: '2026-01-15T09:00:00Z', profit: -5_000 }]), '2026-01-15T10:00:00Z')
    expect(r.loss).toBe(5_000)
    expect(r.limit).toBe(5_000)
    expect(r.breached).toBe(true)
  })

  it('A3: floating loss on an open position counts', () => {
    const r = checkDailyLoss(account([{ closedAt: '2026-01-15T09:00:00Z', profit: -3_000 }], [-2_100]), '2026-01-15T10:00:00Z')
    expect(r.equity).toBe(94_900)
    expect(r.loss).toBe(5_100)
    expect(r.breached).toBe(true)
  })

  it('A4: profit earlier in the day does not raise the reference balance', () => {
    const r = checkDailyLoss(
      account([
        { closedAt: '2026-01-15T08:00:00Z', profit: 2_000 },
        { closedAt: '2026-01-15T10:00:00Z', profit: -6_500 },
      ]),
      '2026-01-15T11:00:00Z',
    )
    expect(r.referenceBalance).toBe(100_000)
    expect(r.equity).toBe(95_500)
    expect(r.loss).toBe(4_500)
    expect(r.breached).toBe(false)
  })

  it("A5: yesterday's loss lowers today's reference balance", () => {
    const r = checkDailyLoss(
      account([
        { closedAt: '2026-01-14T14:00:00Z', profit: -3_000 },
        { closedAt: '2026-01-15T09:00:00Z', profit: -2_500 },
      ]),
      '2026-01-15T10:00:00Z',
    )
    expect(r.referenceBalance).toBe(97_000)
    expect(r.equity).toBe(94_500)
    expect(r.loss).toBe(2_500)
    expect(r.breached).toBe(false)
  })

  it('A6: re-checking an earlier moment ignores trades closed later', () => {
    const r = checkDailyLoss(
      account([
        { closedAt: '2026-01-15T09:00:00Z', profit: -4_000 },
        { closedAt: '2026-01-15T13:00:00Z', profit: -2_000 },
      ]),
      '2026-01-15T10:00:00Z',
    )
    expect(r.equity).toBe(96_000)
    expect(r.loss).toBe(4_000)
    expect(r.breached).toBe(false)
  })

  it('A7: a trade closed exactly at the checked moment counts', () => {
    const r = checkDailyLoss(account([{ closedAt: '2026-01-15T10:00:00Z', profit: -5_000 }]), '2026-01-15T10:00:00Z')
    expect(r.equity).toBe(95_000)
    expect(r.breached).toBe(true)
  })
})

describe('B · The trading day follows Prague time', () => {
  // Bug: bugs/BUG-1.md. This test stays failing until the product is fixed.
  it('B1: summer, a loss just after midnight belongs to the new day', () => {
    const r = checkDailyLoss(
      account([
        { closedAt: '2026-07-14T21:00:00Z', profit: -3_000 }, // 23:00 Prague, 14 Jul
        { closedAt: '2026-07-14T22:30:00Z', profit: -2_500 }, // 00:30 Prague, 15 Jul
      ]),
      '2026-07-14T22:45:00Z', // 00:45 Prague, 15 Jul
    )
    expect(r.tradingDay).toBe('2026-07-15')
    expect(r.referenceBalance).toBe(97_000)
    expect(r.equity).toBe(94_500)
    expect(r.loss).toBe(2_500)
    expect(r.breached).toBe(false)
  })

  it('B2: winter, the same situation is handled correctly', () => {
    const r = checkDailyLoss(
      account([
        { closedAt: '2026-01-14T22:00:00Z', profit: -3_000 }, // 23:00 Prague, 14 Jan
        { closedAt: '2026-01-14T23:30:00Z', profit: -2_500 }, // 00:30 Prague, 15 Jan
      ]),
      '2026-01-14T23:45:00Z', // 00:45 Prague, 15 Jan
    )
    expect(r.tradingDay).toBe('2026-01-15')
    expect(r.loss).toBe(2_500)
    expect(r.breached).toBe(false)
  })
})
