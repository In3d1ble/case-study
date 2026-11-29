// Tests for ticket DL-101, written by the TESTING AI from the approved scenarios in scenarios/DL-101.md.
// The testing AI is a separate session from the coding AI that wrote src/dailyLoss.ts.
// Rules it followed (.agents/skills/tests-from-scenarios/SKILL.md):
//  - Every expected value is copied from the approved scenario, never worked out by running the code.
//  - Each test name starts with the scenario ID, so `--testNamePattern "B1:"` runs exactly one scenario.
//  - step() and check() record each action and check in plain language (test-results/DL-101-test-steps.md).
//  - A test that fails because the product is wrong stays failing until the product is fixed.
import { describe, it } from 'vitest'
import { type Account, checkDailyLoss } from '../../src/dailyLoss'
import { check, checkAccountFailed, step, usd } from '../support/steps'

const INITIAL = 100_000

const account = (closedTrades: Account['closedTrades'], floating: number[] = []): Account => ({
  initialBalance: INITIAL,
  closedTrades,
  openPositions: floating.map((floatingProfit) => ({ floatingProfit })),
})

const startingBalance = () =>
  step(`The account starts with ${usd(INITIAL)}, so the daily loss limit is ${usd(5_000)} (5%)`)

describe('A · The limit (winter time, Prague is UTC+1)', () => {
  it('A1: A loss just below the limit does not fail the account', () => {
    startingBalance()
    step(`A trade closes on 15 January at 10:00 Prague time with a loss of ${usd(4_999)}`)
    const r = step('We check the account on 15 January at 11:00 Prague time', () =>
      checkDailyLoss(account([{ closedAt: '2026-01-15T09:00:00Z', profit: -4_999 }]), '2026-01-15T10:00:00Z'),
    )
    check(`Today's loss is ${usd(4_999)}`, r.loss, 4_999)
    checkAccountFailed(r.breached, false)
  })

  it('A2: A loss of exactly the limit fails the account', () => {
    startingBalance()
    step(`A trade closes on 15 January at 10:00 Prague time with a loss of ${usd(5_000)}`)
    const r = step('We check the account on 15 January at 11:00 Prague time', () =>
      checkDailyLoss(account([{ closedAt: '2026-01-15T09:00:00Z', profit: -5_000 }]), '2026-01-15T10:00:00Z'),
    )
    check(`Today's loss is ${usd(5_000)}`, r.loss, 5_000)
    checkAccountFailed(r.breached, true)
  })

  it('A3: A loss on a trade that is still open counts too', () => {
    startingBalance()
    step(`A trade closes on 15 January at 10:00 Prague time with a loss of ${usd(3_000)}`)
    step(`Another trade is still open, currently at a loss of ${usd(2_100)}`)
    const r = step('We check the account on 15 January at 11:00 Prague time', () =>
      checkDailyLoss(account([{ closedAt: '2026-01-15T09:00:00Z', profit: -3_000 }], [-2_100]), '2026-01-15T10:00:00Z'),
    )
    check(`The account is worth ${usd(94_900)}`, r.equity, 94_900)
    check(`Today's loss is ${usd(5_100)}`, r.loss, 5_100)
    checkAccountFailed(r.breached, true)
  })

  it('A4: A profit earlier in the day does not raise the starting point for the day', () => {
    startingBalance()
    step(`A trade closes on 15 January at 09:00 Prague time with a profit of ${usd(2_000)}`)
    step(`A trade closes on 15 January at 11:00 Prague time with a loss of ${usd(6_500)}`)
    const r = step('We check the account on 15 January at 12:00 Prague time', () =>
      checkDailyLoss(
        account([
          { closedAt: '2026-01-15T08:00:00Z', profit: 2_000 },
          { closedAt: '2026-01-15T10:00:00Z', profit: -6_500 },
        ]),
        '2026-01-15T11:00:00Z',
      ),
    )
    check(`The day started at ${usd(100_000)}, not ${usd(102_000)}`, r.referenceBalance, 100_000)
    check(`Today's loss is ${usd(4_500)}`, r.loss, 4_500)
    checkAccountFailed(r.breached, false)
  })

  it("A5: Yesterday's loss lowers today's starting point", () => {
    startingBalance()
    step(`A trade closes on 14 January at 15:00 Prague time with a loss of ${usd(3_000)}`)
    step(`A trade closes on 15 January at 10:00 Prague time with a loss of ${usd(2_500)}`)
    const r = step('We check the account on 15 January at 11:00 Prague time', () =>
      checkDailyLoss(
        account([
          { closedAt: '2026-01-14T14:00:00Z', profit: -3_000 },
          { closedAt: '2026-01-15T09:00:00Z', profit: -2_500 },
        ]),
        '2026-01-15T10:00:00Z',
      ),
    )
    check(`15 January started at ${usd(97_000)}`, r.referenceBalance, 97_000)
    check(`Today's loss is ${usd(2_500)}`, r.loss, 2_500)
    checkAccountFailed(r.breached, false)
  })

  it('A6: Looking back at an earlier moment ignores trades closed after it', () => {
    startingBalance()
    step(`A trade closes on 15 January at 10:00 Prague time with a loss of ${usd(4_000)}`)
    step(`A trade closes on 15 January at 14:00 Prague time with a loss of ${usd(2_000)}`)
    const r = step('Support checks how the account stood on 15 January at 11:00 Prague time', () =>
      checkDailyLoss(
        account([
          { closedAt: '2026-01-15T09:00:00Z', profit: -4_000 },
          { closedAt: '2026-01-15T13:00:00Z', profit: -2_000 },
        ]),
        '2026-01-15T10:00:00Z',
      ),
    )
    check(`At that moment the loss was ${usd(4_000)}`, r.loss, 4_000)
    checkAccountFailed(r.breached, false)
  })

  it('A7: A trade that closes at the exact moment we check counts', () => {
    startingBalance()
    step(`A trade closes on 15 January at 11:00 Prague time with a loss of ${usd(5_000)}`)
    const r = step('We check the account on 15 January at exactly 11:00 Prague time', () =>
      checkDailyLoss(account([{ closedAt: '2026-01-15T10:00:00Z', profit: -5_000 }]), '2026-01-15T10:00:00Z'),
    )
    check(`The account is worth ${usd(95_000)}`, r.equity, 95_000)
    checkAccountFailed(r.breached, true)
  })
})

describe('B · The trading day follows Prague time', () => {
  // Bug: bugs/BUG-1.md. This test stays failing until the product is fixed.
  it('B1: In summer, a loss just after midnight counts for the new day', () => {
    startingBalance()
    step(`A trade closes on 14 July at 23:00 Prague time with a loss of ${usd(3_000)}`)
    step(`A trade closes on 15 July at 00:30 Prague time with a loss of ${usd(2_500)}`)
    const r = step('We check the account on 15 July at 00:45 Prague time', () =>
      checkDailyLoss(
        account([
          { closedAt: '2026-07-14T21:00:00Z', profit: -3_000 },
          { closedAt: '2026-07-14T22:30:00Z', profit: -2_500 },
        ]),
        '2026-07-14T22:45:00Z',
      ),
    )
    check('The trading day is 15 July (2026-07-15)', r.tradingDay, '2026-07-15')
    check(`15 July started at ${usd(97_000)}`, r.referenceBalance, 97_000)
    check(`Today's loss is ${usd(2_500)}`, r.loss, 2_500)
    checkAccountFailed(r.breached, false)
  })

  it('B2: In winter, the same situation is handled correctly', () => {
    startingBalance()
    step(`A trade closes on 14 January at 23:00 Prague time with a loss of ${usd(3_000)}`)
    step(`A trade closes on 15 January at 00:30 Prague time with a loss of ${usd(2_500)}`)
    const r = step('We check the account on 15 January at 00:45 Prague time', () =>
      checkDailyLoss(
        account([
          { closedAt: '2026-01-14T22:00:00Z', profit: -3_000 },
          { closedAt: '2026-01-14T23:30:00Z', profit: -2_500 },
        ]),
        '2026-01-14T23:45:00Z',
      ),
    )
    check('The trading day is 15 January (2026-01-15)', r.tradingDay, '2026-01-15')
    check(`Today's loss is ${usd(2_500)}`, r.loss, 2_500)
    checkAccountFailed(r.breached, false)
  })
})
