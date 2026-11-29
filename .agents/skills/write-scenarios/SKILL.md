---
name: write-scenarios
description: Stage 1. Reads a ticket and its spec and writes numbered test scenarios to scenarios/<KEY>.md for a person to approve. Use before any Tier 1 or Tier 2 change is tested.
---

# Write scenarios (Stage 1)

**Input:** a ticket key. **Output:** `scenarios/<KEY>.md`, then a stop for a person to approve it (Gate 1).
Nothing is built or run in this stage.

## 1. Read what defines "correct"
- The ticket: description, acceptance criteria and **comments**. Comments often hold decisions made later.
- The linked spec, and an existing test plan if there is one.
- Linked tickets, only to see what is deliberately left to another ticket.
- The code, **only for names**: function names, field names, exact error text. Never take an expected
  result from the code. If the code and the spec disagree, write the scenario from the spec and add the
  disagreement to *Open questions* with a proposed answer. Never pick one silently.

## 2. Write the scenarios
- Look up the tier in `quality.yml` and write it at the top.
- One check per scenario. ID = group letter + number (A1, B2), and the test title will start with it.
- Each scenario: a step, then one row per expected outcome, then `Source:` (spec section, acceptance
  criterion or comment).
- **Expected values are written out as numbers or exact text**, worked out from the spec by hand,
  so a person can check them without reading code. For Tier 1, if a value needs a calculation,
  show it, or point to the reference calculation it came from.
- Always look for: boundaries (exactly at a limit), time (midnight, summer time, month end),
  access (another trader's data), and anything the spec says "always" or "never" about.
- Plan each scenario: `auto`, `manual` (with numbered steps and the reason) or `skip` (with a reason a
  reader will understand). Mark scenarios that are not in an existing test plan as **New**.

## 3. Gate 1
Set `**Status:** Draft, waiting for approval`. Tell the person how many scenarios there are per group,
which are new, manual or skipped and why, and the open questions. **Then stop.**

Apply the person's changes and log each one in the change log. When they approve, they set the status to
`Approved by <name>, <date>`. You never set it yourself. `tests-from-scenarios` refuses to start otherwise.
