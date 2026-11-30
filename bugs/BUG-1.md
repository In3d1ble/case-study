# BUG-1 · In summer, a trader can be failed for a loss that belongs to the previous day

**Ticket:** DL-101 · **Found by:** scenario B1 · **Tier:** 1 · **Severity:** high (a trader fails who should not)

## What happens
Between 00:00 and 01:00 Prague time in summer, the daily loss check treats the moment as part of
the **previous** trading day. Losses from late the evening before and losses just after midnight are
added together, and the account is marked as breached.

## What should happen
The trading day follows Prague time in summer too (spec §2). At 00:45 on 15 July a new day has started.
Its reference balance includes the evening's loss, and only the losses after midnight count (spec §3).

## Steps to reproduce
Account with initial balance 100,000:
1. Trade closed 14 July 23:00 Prague time (21:00 UTC) with −3,000.
2. Trade closed 15 July 00:30 Prague time (22:30 UTC on 14 July) with −2,500.
3. Check the daily loss at 15 July 00:45 Prague time (22:45 UTC on 14 July).

| | Expected (scenario B1) | Actual |
|---|---|---|
| Trading day | 2026-07-15 | 2026-07-14 |
| Reference balance | 97,000 | 100,000 |
| Loss | 2,500 | 5,500 |
| Breached | **no** | **yes** |

## Evidence
`npm run test:scenarios` → scenario B1 fails. The plain-language steps are in
`test-results/DL-101-test-steps.md` (section B1). The same situation in winter (scenario B2) passes.

## How sure
Very sure. Reproduced on every run, and the winter case passing narrows it to summer time.

## Proposed rule for the standard
Any rule tied to a calendar day needs a summer-time scenario. The same bug could hide in every other daily
rule (daily profit targets, daily trading limits), and a winter-only test would never show it.
*Proposed by the testing AI. A person decides whether it goes into the standard.*

## Notes for the developer (guesses)
*Guess:* the trading day is computed with a fixed UTC+1 offset (`PRAGUE_OFFSET_MS`), which is wrong
during summer time (UTC+2). A timezone-aware conversion to Europe/Prague should fix it.
