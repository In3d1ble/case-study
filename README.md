# Trust what we ship: a small demo

Who decides what's correct when AI writes the code? This repository shows, on a small made-up example,
why tests written by the same AI that wrote the code are not enough, and what to do instead.
It belongs to a QA Lead case study. "The company" is a fictional prop trading firm.

## The example

A typical prop trading rule (ticket DL-101, spec in `docs/spec/daily-loss-limit.md`): an account fails if it
loses 5% of its starting balance in one trading day, and the trading day follows Prague time, in summer too.

Two AIs are involved:

- **The coding AI** writes the rule (`src/dailyLoss.ts`). Asked to add tests, it writes them by reading its
  own code (`tests/coding-ai/`).
- **The testing AI** is a separate session. It drafts test scenarios from the spec, a person approves them
  (`scenarios/DL-101.md`), and it turns the approved scenarios into tests (`tests/scenarios/`).

| | Tests the coding AI wrote from its own code | Tests written from approved scenarios |
|---|---|---|
| Lines of code the tests run through | 100% | 100% |
| Found the summer-time bug | **No** | **Yes** |

Both sets of tests run through every line. Only the tests written from the spec, approved by a person,
notice that on a July night at 00:45 a trader is failed for losses that belong to two different days.

## What was tested, in plain language

Every run of the scenario tests writes [`test-results/DL-101-test-steps.md`](test-results/DL-101-test-steps.md):
each scenario, what the test did, what it checked, and whether each check passed. Anyone can read it
without reading code. For example:

> **❌ B1 · In summer, a loss just after midnight counts for the new day**
> 1. The account starts with 100,000 USD, so the daily loss limit is 5,000 USD (5%)
> 2. A trade closes on 14 July at 23:00 Prague time with a loss of 3,000 USD
> 3. A trade closes on 15 July at 00:30 Prague time with a loss of 2,500 USD
> 4. We check the account on 15 July at 00:45 Prague time
>     - ❌ Today's loss is 2,500 USD. **Actually: 5,500 USD**
>     - ❌ The account is not failed. **Actually: the account is failed**

## The problem, then my approach

You need Node.js 22 or newer. Run `npm install` once. Each part is a branch:

**The problem** (the situation the backend engineer described, not my proposal):

```bash
git checkout step-1-coding-ai-tests
npm run test:coding-ai           # all pass
npm run coverage:coding-ai       # 100% of lines
```

**My approach, step 1:** tests written from approved scenarios find the bug.

```bash
git checkout step-2-scenarios-find-the-bug
npm run test:scenarios           # B1 fails. Read test-results/DL-101-test-steps.md and bugs/BUG-1.md
```

**My approach, step 2:** the bug is fixed and every scenario passes.

```bash
git checkout step-3-bug-fixed
npm run test:scenarios           # all pass
npm run quality-gate -- --ticket DL-101 --files src/dailyLoss.ts
git checkout main
```

## Try the workflow yourself

1. Get the code: `git clone https://github.com/In3d1ble/case-study.git`, then `cd case-study`, `npm install`,
   `git checkout step-1-coding-ai-tests`
2. Open the folder in your AI coding tool (Cursor, Claude Code or Copilot).
3. Ask: *"Follow `.agents/skills/write-scenarios/SKILL.md` for ticket DL-101. The ticket is `docs/spec/daily-loss-limit.md`."*
4. Read the drafted scenarios in `scenarios/DL-101.md`. If you agree with them, change the Status line to
   `Approved by <your name>, <date>`. Only a person does this.
5. In a **new chat**, ask: *"Follow `.agents/skills/tests-from-scenarios/SKILL.md` for DL-101."*
6. Read the results in `test-results/DL-101-test-steps.md` and any bug reports in `bugs/`.

Each run can draft different scenarios, so the numbers will vary. What should stay the same is that a person
approves what correct means, and the tests are written from that. The new chat in step 5 matters: the tests
come from a separate session, not from the one that read the code first.

## What else is in here

| Path | What it is |
|---|---|
| `docs/QUALITY_STANDARD.md` | The quality standard: five principles and the rules for each risk tier |
| `quality.yml` | Which parts of the code are Tier 1, 2 or 3. Read by the pipeline and by AI tools |
| `AGENTS.md` | The testing rules for AI coding tools. Tools like Cursor and Claude Code read it automatically |
| `.agents/skills/` | Shared instructions: draft scenarios, write tests from scenarios, review tests |
| `scenarios/DL-101.md` | The scenarios, written from the spec and approved by a person |
| `bugs/BUG-1.md` | The bug report, written for someone who did not see the test run |
| `scripts/quality-gate.ts` | Checks a change against its tier, for example that every approved scenario has a test |
| `.github/workflows/quality.yml` | The pipeline that runs all of this on every change |

## How this was made

All code, specs and scenarios are made up, and were written with Claude (Anthropic) for this case study.
The coding AI's tests are a fair example of what AI coding tools typically write: reasonable tests that
check the code does what it does. The shared instructions are based on a workflow I built and am trialling
in my current job, rewritten from scratch. No material from any employer is included.
