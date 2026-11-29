# AGENTS.md

Instructions for AI coding tools working in this repository. People: see README.md.

## Commands
- `npm test`: all tests
- `npm run test:scenarios`: tests written from approved scenarios. Also writes `test-results/<TICKET>-test-steps.md`
- `npm run quality-gate`: the same checks the pipeline runs

## Testing at The company (quality standard v0.1, full text: docs/QUALITY_STANDARD.md)
1. Before you start, look up the tier of every file you change in `quality.yml`.
2. Tests are written from `scenarios/<TICKET>.md`, never from the code.
   If there are no approved scenarios for a Tier 1 or Tier 2 change, use the `write-scenarios` instructions
   and stop for a person to approve them.
3. If you wrote the code in this session, do not write its tests. Hand over to a new session that uses the
   `tests-from-scenarios` instructions.
4. Expected results come from the scenario. Never work out an expected result by running the code under test.
5. Describe every action with `step()` and every check with `check()` (tests/support/steps.ts), in words a
   person who does not read code would understand.
6. If a test fails because the product is wrong, do not change the expected result. Leave the test failing,
   write `bugs/BUG-<n>.md` and tell the person.
7. If you cannot write a meaningful check, say so in the merge request instead of writing a weak test.
8. Tests must give the same result on every computer: use fixed UTC timestamps, never the machine's clock or timezone.

## Never
- Use real trader data, real payment details or production credentials in tests.
- Mark a scenario file as Approved. Only a person does that.
- Change `quality.yml` to make a check pass.
