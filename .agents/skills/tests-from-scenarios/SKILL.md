---
name: tests-from-scenarios
description: Stage 2. Turns approved scenarios into automated tests, runs them, and writes plain-language bug reports. Use in a NEW session, never the one that wrote the code.
---

# Tests from scenarios (Stage 2)

**Input:** a ticket key whose `scenarios/<KEY>.md` is approved.
**Output:** `tests/scenarios/<KEY>.test.ts`, bug reports in `bugs/`, and a hand-off to a person (Gate 2).

## 0. Preconditions: stop and tell the person if any fails
- The status in `scenarios/<KEY>.md` starts with **Approved by**.
- This session did not write the code being tested.

## 1. Write the tests
- One test per scenario. The title starts with the scenario ID and a colon (`B1: ...`), so
  `--grep "B1:"` runs exactly one.
- **Copy every expected value from the scenario.** Never compute it by calling the code under test,
  and never import a helper from the code to build an expected value.
- Do not mock the unit under test. Mock only what is outside the system (payment provider, clock).
- Fixed UTC timestamps only. A comment shows the local time a person would recognise.
- Synthetic data only. Never real trader data, never real payment details.

## 2. Run and decide
For each failure decide what it is:
- **A test problem** (typo, wrong data, timing): fix the test.
- **The product does not do what the approved scenario says:** a candidate bug. Run it again and check
  the data before calling it a bug.
- **The expected value itself looks wrong:** ask the person. Never change it on your own.

**Never make a test pass by changing its expected value to whatever the product does.**

Run the suite twice. A test that changes result between runs is flaky. Fix it before handing over.

## 3. Bugs
For each product bug write `bugs/BUG-<n>.md` in plain language, for someone who did not see the run:
what happens, what should happen (with its source), steps to reproduce, the evidence, how sure you are
and why. Guesses about the cause go only under *Notes for the developer*, labelled as guesses.
Leave the test failing with a comment pointing to the bug. It turns green when the product is fixed.

## 4. Gate 2 hand-off
Tell the person: passed, failed (bugs), manual and skipped counts. List each bug with a link.
The person reads the tests against the scenarios, does exploratory testing, and signs off. You never do.
