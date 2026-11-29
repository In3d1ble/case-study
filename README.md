# Who checks the checker?

A small, fully synthetic demo for a QA Lead case study about quality in an organisation where
coding agents write most of the code. "The company" is a fictional prop trading firm.

**The point in one table:**

| | Tests the coding agent wrote for its own code | Tests written from approved scenarios |
|---|---|---|
| Line coverage | **100%** | 100% |
| Mutation score | **81%** | 100% |
| Found the bug that fails a trader in summer | **No** | **Yes** |

Coverage and mutation score both looked healthy. Neither could see the bug, because the agent's tests
agreed with the agent's code. Only tests written from the spec, approved by a person, caught it.

## What is in here
| Path | What it is |
|---|---|
| `docs/spec/daily-loss-limit.md` | The product spec for ticket DL-101: the daily loss limit |
| `src/dailyLoss.ts` | The agent's implementation |
| `tests/agent/` | Tests the same agent wrote by reading its own code |
| `scenarios/DL-101.md` | Scenarios written from the spec and approved by a person (Gate 1) |
| `tests/scenarios/` | Tests a separate agent wrote from those scenarios |
| `bugs/BUG-1.md` | The bug report, written for someone who did not see the run |
| `docs/QUALITY_STANDARD.md` | The quality standard: one page, by risk tier |
| `quality.yml` | Risk tier per path, read by CI and by agents |
| `AGENTS.md` | The standard, written for coding agents |
| `.agents/skills/` | `write-scenarios`, `tests-from-scenarios`, `review-tests` |
| `scripts/quality-gate.ts`, `.github/workflows/quality.yml` | The same rules, enforced in CI |
| `docs/mutation-reports/` | Saved mutation reports from step 1 and step 4 (open in a browser). Your own runs write to `reports/mutation/` |

## Run it
Needs Node 22. Then `npm install`.

Each demo step is a branch, so you can walk through it with `git checkout`:

```bash
git checkout step-1-agent-tests
npm run test:agent          # 8 passed
npm run coverage:agent      # 100% lines and branches
npm run mutation:agent      # 81%. Survivors: the "exactly 5,000" boundary and the timezone offset

git checkout step-2-scenarios
npm run test:scenarios      # B1 fails: a trader is failed at 00:45 on a July night. See bugs/BUG-1.md
npm run quality-gate -- --ticket DL-101 --files src/dailyLoss.ts   # blocked: no passing mutation run

git checkout step-3-fixed
npm run test:scenarios      # all green
npm run mutation:scenarios  # 92%. Above the bar, but 3 survivors to review

git checkout step-4-mutation-review
npm run mutation:scenarios  # 100% after adding A6 and A7, which the review asked for
npm run quality-gate -- --ticket DL-101 --files src/dailyLoss.ts   # passes

git checkout main
```

Bonus: on a laptop set to Prague time, `npm run mutation:scenarios:local-time` leaves one mutant alive
(removing the timezone altogether). The test only passed because the laptop is in Prague. In UTC,
which CI uses, the mutant dies. That became rule R1 in the standard.

## How this was made
All code, specs and scenarios are synthetic and were written with Claude (Anthropic) for this case study.
The agent-written tests are deliberately representative of what agents typically produce when asked to
"add tests" to code they just wrote. They are reasonable tests, not a straw man. The skills are
clean-room versions of a workflow I built and am trialling at my current job. No material from any
employer is included.
