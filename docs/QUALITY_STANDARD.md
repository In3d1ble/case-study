# Quality standard · version 0.1 (draft for the QA guild)

**Goal:** make the right way to test the easiest way, for engineers and for AI coding tools.

This page is the version for people. The same rules reach AI tools through `AGENTS.md` and the shared
instructions in `.agents/skills/`, and reach the build pipeline through `quality.yml`.

## Five principles

1. **A person decides what correct means.** AI can draft test scenarios from the ticket and the spec.
   A person reads them, changes them and approves them.
2. **The AI that wrote the code does not write its tests alone.** A separate AI session, or a person,
   writes the tests from the approved scenarios.
3. **Expected results never come from running the code and copying what it returns.** They come from
   the ticket, the spec, or another trusted source, such as a calculation from the finance team.
4. **The higher the risk, the stricter the rules.** See the tiers below.
5. **Prevent first, then learn from production.** We aim to catch problems before release. When something
   slips through, we add a rule or scenario so the same kind of bug does not come back.

## Tiers

| | Tier 1: money, trader accounts, trading rules | Tier 2: the rest of the product | Tier 3: internal tools, text, settings |
|---|---|---|---|
| Examples | Payouts, payments, identity checks, loss limit rules, who can see which account | Dashboards, sign-up flow, education content | Admin tools, marketing text |
| Who approves the scenarios | A second person, not the one who built it | The person who owns the change | Not required |
| Who writes the tests | A separate AI or person, from the approved scenarios | A separate AI or person, from the approved scenarios | The team decides |
| Extra checks | Trader A can never see or change trader B's account. Results compared with an independent calculation where one exists | None | None |
| Test data | Made-up traders and the payment providers' test environments. Never real customer data or real money | Made-up data | Made-up data |
| Release | Waits for a person's OK, after they read the test steps and do exploratory testing | Goes out automatically once all tests pass. The owner still closes the ticket | Goes out once automated checks pass |
| After release | Behind a switch that can turn it off at once, plus a daily comparison of our payment records with the provider's | Normal monitoring | Normal monitoring |

**How code gets its tier.** Tiers belong to parts of the system, not to individual features. Folders are
listed in `quality.yml`. New work in an existing Tier 1 area is Tier 1 automatically. For something new,
the tier is set when the ticket is written, by asking: does this change touch money, trader accounts,
trading rules, or who can see which account? If yes, or if unsure, it is Tier 1. The guild checks the list
every quarter.

## What this standard deliberately does not require

- **A code coverage target.** Coverage is the share of code lines the tests run through. AI reaches 100%
  easily, and it says nothing about whether the results were checked.
- **One mandatory test tool.** The standard says what must be proven. Teams choose how.
- **Counts as targets**, such as the number of tests or bugs found per person.
- **A ban on manual testing.** When something is best checked by a person, the steps are written down so
  someone else can repeat them.

## Skipping a rule

Any rule can be skipped if the team writes down why in the merge request
(`quality-exception: <reason>`). The guild reads these every month. A rule that keeps being skipped is
probably wrong, and we change it.

## Rules we learned

Each rule says what taught it. New rules come from incidents, bugs and support cases.

| Rule | Learned from |
|---|---|
| Any rule tied to a calendar day needs a summer-time scenario | DL-101, BUG-1: a trader failed at 00:45 on a July night. Proposed in the bug report, agreed by the guild |

## Changing this standard

Anyone can propose a change as a merge request to this file. The QA guild discusses it. It is agreed when
nobody has a strong objection. If the guild cannot agree, the QA Lead decides and explains why.
