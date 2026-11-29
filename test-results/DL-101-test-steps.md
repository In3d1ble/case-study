# DL-101 · What was tested

Written automatically every time the scenario tests run. Each scenario lists what the test did,
then what it checked. Scenarios come from `scenarios/DL-101.md`.

**8 passed, 1 failed.**

## ✅ A1 · A loss just below the limit does not fail the account

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 15 January at 10:00 Prague time with a loss of 4,999 USD
3. We check the account on 15 January at 11:00 Prague time
    - ✅ Today's loss is 4,999 USD
    - ✅ The account is not failed

## ✅ A2 · A loss of exactly the limit fails the account

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 15 January at 10:00 Prague time with a loss of 5,000 USD
3. We check the account on 15 January at 11:00 Prague time
    - ✅ Today's loss is 5,000 USD
    - ✅ The account is failed

## ✅ A3 · A loss on a trade that is still open counts too

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 15 January at 10:00 Prague time with a loss of 3,000 USD
3. Another trade is still open, currently at a loss of 2,100 USD
4. We check the account on 15 January at 11:00 Prague time
    - ✅ The account is worth 94,900 USD
    - ✅ Today's loss is 5,100 USD
    - ✅ The account is failed

## ✅ A4 · A profit earlier in the day does not raise the starting point for the day

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 15 January at 09:00 Prague time with a profit of 2,000 USD
3. A trade closes on 15 January at 11:00 Prague time with a loss of 6,500 USD
4. We check the account on 15 January at 12:00 Prague time
    - ✅ The day started at 100,000 USD, not 102,000 USD
    - ✅ Today's loss is 4,500 USD
    - ✅ The account is not failed

## ✅ A5 · Yesterday's loss lowers today's starting point

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 14 January at 15:00 Prague time with a loss of 3,000 USD
3. A trade closes on 15 January at 10:00 Prague time with a loss of 2,500 USD
4. We check the account on 15 January at 11:00 Prague time
    - ✅ 15 January started at 97,000 USD
    - ✅ Today's loss is 2,500 USD
    - ✅ The account is not failed

## ✅ A6 · Looking back at an earlier moment ignores trades closed after it

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 15 January at 10:00 Prague time with a loss of 4,000 USD
3. A trade closes on 15 January at 14:00 Prague time with a loss of 2,000 USD
4. Support checks how the account stood on 15 January at 11:00 Prague time
    - ✅ At that moment the loss was 4,000 USD
    - ✅ The account is not failed

## ✅ A7 · A trade that closes at the exact moment we check counts

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 15 January at 11:00 Prague time with a loss of 5,000 USD
3. We check the account on 15 January at exactly 11:00 Prague time
    - ✅ The account is worth 95,000 USD
    - ✅ The account is failed

## ❌ B1 · In summer, a loss just after midnight counts for the new day

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 14 July at 23:00 Prague time with a loss of 3,000 USD
3. A trade closes on 15 July at 00:30 Prague time with a loss of 2,500 USD
4. We check the account on 15 July at 00:45 Prague time
    - ❌ The trading day is 15 July (2026-07-15). **Actually: 2026-07-14**
    - ❌ 15 July started at 97,000 USD. **Actually: 100,000 USD**
    - ❌ Today's loss is 2,500 USD. **Actually: 5,500 USD**
    - ❌ The account is not failed. **Actually: the account is failed**

## ✅ B2 · In winter, the same situation is handled correctly

1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
2. A trade closes on 14 January at 23:00 Prague time with a loss of 3,000 USD
3. A trade closes on 15 January at 00:30 Prague time with a loss of 2,500 USD
4. We check the account on 15 January at 00:45 Prague time
    - ✅ The trading day is 15 January (2026-01-15)
    - ✅ Today's loss is 2,500 USD
    - ✅ The account is not failed
