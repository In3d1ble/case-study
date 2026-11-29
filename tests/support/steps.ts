// Records what each scenario test does and checks, in plain language, so a person who does not read code
// can see exactly what was tested. tests/support/write-test-steps.ts turns the records into a Markdown file.
//
//   step('A trade closes at 10:00 Prague time with a loss of 5,000 USD')
//   const result = step('We check the account at 11:00 Prague time', () => checkDailyLoss(...))
//   check("Today's loss is 5,000 USD", result.loss, 5_000)
import { expect } from 'vitest'

export interface StepRecord {
  kind: 'step' | 'check'
  text: string
  passed?: boolean
  actual?: string
}

export interface TestRecord {
  file: string
  name: string
  steps: StepRecord[]
}

export const records: TestRecord[] = []

function current(): TestRecord {
  const { testPath = '', currentTestName = '' } = expect.getState()
  let record = records.find((r) => r.file === testPath && r.name === currentTestName)
  if (!record) {
    record = { file: testPath, name: currentTestName, steps: [] }
    records.push(record)
  }
  return record
}

/** Something the test does. Returns whatever the optional action returns. */
export function step<T>(text: string, action?: () => T): T {
  current().steps.push({ kind: 'step', text })
  return action ? action() : (undefined as T)
}

/** Something the test checks. Every check runs and is reported, even after an earlier one fails. */
export function check<T>(text: string, actual: T, expected: T, show: (value: T) => string = plain): void {
  const passed = Object.is(actual, expected)
  current().steps.push({ kind: 'check', text, passed, actual: passed ? undefined : show(actual) })
  expect.soft(actual, text).toBe(expected)
}

/** Checks whether the account is failed, and words the result for a reader. */
export function checkAccountFailed(actual: boolean, expected: boolean): void {
  const words = (failed: boolean) => (failed ? 'the account is failed' : 'the account is not failed')
  const text = words(expected)
  check(text.charAt(0).toUpperCase() + text.slice(1), actual, expected, words)
}

const plain = (value: unknown) => (typeof value === 'number' ? usd(value) : String(value))

/** Formats an amount the way people read it: 100000 → "100,000 USD". */
export const usd = (amount: number) => `${amount.toLocaleString('en-US')} USD`
