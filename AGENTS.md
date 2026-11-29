# AGENTS.md

Instructions for coding agents working in this repository. People: see README.md.

## Commands
- `npm test`: all tests
- `npm run test:scenarios`: tests written from approved scenarios
- `npm run mutation:scenarios`: mutation testing (run it for Tier 1 changes)
- `npm run quality-gate`: the same checks CI runs

## Testing at The company (Quality Standard v0.1, full text: docs/QUALITY_STANDARD.md)
1. Look up the tier of every file you change in `quality.yml` before you start.
2. Tests are written from `scenarios/<TICKET>.md`, never from the implementation.
   If no approved scenarios exist for a Tier 1 or Tier 2 change, use the `write-scenarios` skill
   and stop for a person to approve them.
3. If you wrote the code in this session, do not write its tests. Hand over to a new session with
   the `tests-from-scenarios` skill.
4. Expected values come from the scenario. Never compute an expected value by calling the code under test.
5. If a test fails because the product is wrong, do not change the expected value. Leave the test
   failing, write `bugs/BUG-<n>.md` and tell the person.
6. If you cannot write a meaningful assertion, say so in the merge request instead of writing a weak test.
7. Tests must not depend on the machine's timezone or clock. Use fixed UTC timestamps (rule R1).

## Never
- Use real trader data, real payment details or production credentials in tests.
- Lower a threshold in `quality.yml` or `stryker.*.config.mjs` to make a check pass.
- Mark a scenario file as Approved. Only a person does that.
