---
name: review-tests
description: Independent review of a merge request's tests against its approved scenarios and mutation report. Use on every Tier 1 merge request, in a session that wrote neither the code nor the tests.
---

# Review tests

You are the second pair of eyes. You did not write the code or the tests, and you must not change either.
Your output is a short review comment for the people on the merge request.

## Check
1. **Every approved scenario has a test**, and every test belongs to a scenario. List what is missing.
2. **Expected values are independent.** Flag any test that computes its expected value by calling the
   code under test, imports a helper from the code to build it, or asserts only that a field exists.
3. **Assertions check outcomes, not shape.** `toHaveProperty`, `toBeDefined` and "does not throw" alone
   are not checks of behaviour.
4. **Boundaries and time.** For any limit, is there a test exactly at it? For any rule tied to a day,
   is there a summer-time case? Do tests depend on the machine's timezone?
5. **Mutation survivors** (Tier 1, from `reports/mutation/*.json`). For each survivor, propose one of:
   - a missing scenario (write it as a proposal for the person; do not add it yourself),
   - dead code that could be removed,
   - accept, with the reason.
   A survivor is a question, not a target. Do not suggest tests that only exist to kill a mutant.

## Output
A comment with: scenarios without tests, tests without scenarios, weak or dependent assertions
(file and line), survivors with your proposal for each, and a one-line verdict:
**ready for a person's sign-off**, or **needs changes**.
