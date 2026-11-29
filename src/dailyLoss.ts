// Written by the coding agent for ticket DL-101 (see docs/spec/daily-loss-limit.md).
// Fixed in DL-101 after scenario B1 failed (bugs/BUG-1.md): the trading day now follows Prague summer time.

export interface ClosedTrade {
  /** When the trade was closed, as an ISO timestamp in UTC. */
  closedAt: string
  /** Realised profit (negative for a loss), in USD. */
  profit: number
}

export interface OpenPosition {
  /** Current floating profit (negative for a loss), in USD. */
  floatingProfit: number
}

export interface Account {
  initialBalance: number
  closedTrades: ClosedTrade[]
  openPositions: OpenPosition[]
}

export interface DailyLossResult {
  tradingDay: string
  referenceBalance: number
  equity: number
  loss: number
  limit: number
  breached: boolean
}

export const MAX_DAILY_LOSS_PCT = 0.05

/** The Prague trading day (YYYY-MM-DD) that a UTC timestamp belongs to. Follows summer time (spec §2). */
export function tradingDay(isoTime: string): string {
  const pragueDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return pragueDate.format(new Date(isoTime))
}

export function maxDailyLoss(initialBalance: number): number {
  return initialBalance * MAX_DAILY_LOSS_PCT
}

/** Balance at the start of the given trading day. */
export function referenceBalance(account: Account, day: string): number {
  const closedBefore = account.closedTrades.filter((t) => tradingDay(t.closedAt) < day)
  return account.initialBalance + closedBefore.reduce((sum, t) => sum + t.profit, 0)
}

/** Equity at a moment: closed trades so far plus floating profit of open positions. */
export function equityAt(account: Account, now: string): number {
  const closedSoFar = account.closedTrades.filter((t) => t.closedAt <= now)
  const realised = closedSoFar.reduce((sum, t) => sum + t.profit, 0)
  const floating = account.openPositions.reduce((sum, p) => sum + p.floatingProfit, 0)
  return account.initialBalance + realised + floating
}

export function checkDailyLoss(account: Account, now: string): DailyLossResult {
  const day = tradingDay(now)
  const reference = referenceBalance(account, day)
  const equity = equityAt(account, now)
  const loss = reference - equity
  const limit = maxDailyLoss(account.initialBalance)
  return { tradingDay: day, referenceBalance: reference, equity, loss, limit, breached: loss >= limit }
}
