# Quality Standard · v0.1 (draft for guild review)

**Goal:** make the right way to test the easy way, for engineers and for coding agents.
This page is the human version. The same rules reach agents through `AGENTS.md` and the skills in
`.agents/skills/`, and reach CI through `quality.yml` and `scripts/quality-gate.ts`.

## Five principles
1. **A person owns what "correct" means.** Test scenarios come from intent (the ticket, the spec,
   the trader's experience). AI may draft them, and a person approves them.
2. **The author of the code is never the only author of its tests.** A different person or a
   separate agent session writes the tests from the approved scenarios.
3. **Expected values never come from the code under test.** They come from the spec, a reference
   calculation or upstream data.
4. **Strictness follows risk.** Money and trader data get a hard gate. A copy change does not.
5. **Production is the final test.** Every incident ends with a question: which rule would have
   caught this? The answer goes into "Rules we learned" below.

## Definition of Tested
| | Tier 1 · money, identity, trading rules, access between traders | Tier 2 · core product | Tier 3 · internal tools, copy, config |
|---|---|---|---|
| Scenarios | Approved by a person **before** merge | AI-drafted, approved by a person | Not required |
| Who writes the tests | Not the code's author (person or agent session) | Not the code's author | Author |
| Expected values | Independent: spec, reference calculation or upstream data | From approved scenarios | Author's judgement |
| Test strength | Mutation score ≥ 80% on changed files. Every survivor reviewed | Not measured | Not measured |
| Access | Trader A can never see or change trader B's data: tested on every change | Where data is per-user | No |
| Data | Synthetic data and provider sandboxes only | Synthetic | Synthetic |
| Exploratory testing | Yes, by someone other than the author | On user-facing changes | No |
| Sign-off | A person signs off with evidence attached (steps, results) | Scenario approval is the gate. Automated checks ship it | Automated checks |
| In production | Behind a flag, with a named production check (alert, reconciliation) | Normal monitoring | Normal monitoring |
| CI mode | **block** | warn | none |

Tiers are declared per path in `quality.yml`. The team owning the code chooses the tier, and the guild
reviews the list once a quarter.

## What this standard deliberately does not set
- **No code coverage target.** Agents can reach 100% trivially. Coverage says which lines ran, not
  whether anything was checked.
- **No mandated test framework or tool.** The standard says *what* must be true, not *which tool*.
- **No mutation target outside Tier 1.** It costs CI time, and we spend that where the money is.
- **No counts as goals.** Not tests written, not bugs found per person. Counts get gamed.
- **No QA approval of every deploy.** On Tier 2 the gate is the approved scenarios, not each release.

## Exceptions
Any rule can be skipped with a written reason in the merge request (`quality-exception: <reason>`).
The guild reads all exceptions monthly. A rule that keeps getting skipped is a bad rule, and we change it.

## Rules we learned
Each rule names what taught it. New rules come from incidents, bug reviews and mutation survivors.
| ID | Rule | Learned from |
|---|---|---|
| R1 | Time-dependent tests must not depend on the machine's timezone. CI runs them with `TZ=UTC` | DL-101: a mutant survived on a laptop in Prague and died in UTC |
| R2 | Any rule tied to a calendar day has a summer-time scenario | DL-101, BUG-1 |

## Changing this standard
Anyone can propose a change as a merge request to this file. The QA guild discusses it, and it
merges when the guild agrees (rough consensus, QA Lead decides if there is none). Versions follow
`MAJOR.MINOR`. Repos declare the version they follow in `quality.yml`.
