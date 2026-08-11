---
name: verify-test-scripts
description: Audits and runs generated JavaScript test files (.spec.js / .test.js) to catch self-bugs, flaky logic, missing await calls, broken selectors, or syntax errors.
---

# Verify and Debug Test Scripts

When invoked, perform a static code audit and execution dry-run on test files in the workspace to verify there are no bugs in the test scripts themselves.

## Phase 1: Static Quality Audit
Scan target `.spec.js` / `.test.js` files for common test implementation bugs:
1. **Async / Await Flaws:** Missing `await` on asynchronous operations, page navigations, or assertions.
2. **Selector Fragility:** Hardcoded dynamic IDs, overly specific XPath expressions, or unhandled dynamic loading states.
3. **Assertion Logic:** "False positive" tests (e.g., missing assertions inside callbacks/loops, empty `expect()` statements, or tautological assertions).
4. **Scope Isolation:** Variable leaking between tests, missing `beforeEach`/`afterEach` resets, or interdependent test execution order.
5. **Syntax & Linter Errors:** Unresolved imports, incorrect framework syntax (Playwright vs. Cypress vs. Jest mix-ups), or missing fixtures.

## Phase 2: Test Execution & Self-Check
1. Execute the linter/type-check command if present (`npm run lint` or `npx tsc --noEmit`).
2. Run the test suite in dry-run or standard mode (e.g., `npx playwright test --dry-run` or `npx jest --bail`).
3. If errors or failures occur due to test setup or script bugs, automatically apply fixes to the `.spec.js` files and re-verify.

## Output Summary
Provide a brief report listing:
- Files audited and validated.
- Any test script bugs detected and auto-corrected.
- Confirmation that the test files are clean and ready to run.
