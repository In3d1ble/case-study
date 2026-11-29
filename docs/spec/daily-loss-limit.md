# Spec: Daily Loss Limit (ticket DL-101)

> Synthetic product spec written for this demo. "The company" is a fictional prop trading firm.

## Why it matters
A trader who breaches the daily loss limit fails their account. Failing a trader by mistake
costs us their trust and possibly a refund. Missing a real breach costs us money.

## 1. The limit
- Every account has an **initial balance** chosen at purchase (for example 100,000 USD).
- The **maximum daily loss** is **5% of the initial balance**. For 100,000 USD that is 5,000 USD.
- The limit does not change when the balance grows.

## 2. The trading day
- A trading day runs from **00:00 to 24:00 Prague time** (Europe/Prague).
- Prague time changes between winter time (UTC+1) and summer time (UTC+2).
  **The trading day always follows local Prague time, in summer too.**

## 3. Reference balance
- The **reference balance** for a day is the account balance at **00:00 Prague time** that day:
  the initial balance plus the profit or loss of every trade closed before the day started.
- Profit made earlier in the same day does **not** raise the reference balance.

## 4. Equity
- **Equity** at a moment = initial balance + profit or loss of every trade closed so far
  + floating profit or loss of every position still open.

## 5. Breach
- An account **breaches** the limit when `reference balance − equity` **reaches or exceeds**
  the maximum daily loss. Exactly 5,000 USD of loss on a 100,000 USD account is a breach.

## Out of scope for DL-101
- What happens to open positions after a breach (ticket DL-102).
