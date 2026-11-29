---
name: review-tests
description: Independent review of a merge request's tests against its approved scenarios. Use on every Tier 1 merge request, in a session that wrote neither the code nor the tests.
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
5. **The test steps read correctly.** In `test-results/<KEY>-test-steps.md`, does each step and check say
   what the test really does? A check described as "the account is not failed" must really check that.
6. **Missing scenarios.** Is there behaviour in the spec that no scenario covers? Write it as a proposal
   for the person. Do not add it yourself.

## Output
A comment with: scenarios without tests, tests without scenarios, weak or dependent checks
(file and line), proposed new scenarios, and a one-line verdict:
**ready for a person's sign-off**, or **needs changes**.
