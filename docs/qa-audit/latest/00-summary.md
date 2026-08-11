# ScoreFit E2E — Architecture Audit Summary

**Date:** 2026-08-11
**Scope:** Whole repo (`tests/`, `docs/`, `.agents/`, config, git-tracked files). `archive/` excluded — it's already isolated and documented as out-of-scope in `README.md`.
**Method:** Direct grep/find counts against the working tree, not estimates. See `findings.json` for the machine-readable version of every row below.

## How to read this

Five reports, one per category. Every row is one finding: where it is, what's wrong in plain words, why it matters, how bad it is, and a one-line fix suggestion.

| # | Report | What it covers |
|---|---|---|
| 01 | [structure-and-organization](01-structure-and-organization.md) | Folder/file layout inconsistencies |
| 02 | [test-code-quality](02-test-code-quality.md) | Flaky/noisy patterns inside spec files |
| 03 | [documentation-traceability](03-documentation-traceability.md) | Docs that promise tests which don't exist |
| 04 | [coverage-gaps](04-coverage-gaps.md) | Features missing negative/edge test flows |
| 05 | [security-hygiene](05-security-hygiene.md) | Secrets and credential handling |

## Counts by severity

| Severity | Count |
|---|---|
| High | 5 |
| Medium | 8 |
| Low | 6 |
| **Total** | **19** |

(Plus 1 checked-and-clean item, `SEC-02`, not counted as a finding.)

## Top 5 to fix first

1. **[CQ-01]** 195 `waitForTimeout` calls across all 15 spec files — the single biggest source of flaky/slow test runs. *(High)*
2. **[DOC-01]** `tests/orders/negative-flow/` has a documented test plan but zero implementing test code — anyone trusting the docs believes negative-order coverage exists when it doesn't. *(High)*
3. **[COV-01/02/03]** `attendance`, `members`, and `payments` — three of the app's most business-critical features — have *only* happy-path tests, no negative or edge coverage at all. *(High)*
4. **[CQ-03]** 14 of 15 specs sign in with hand-written code instead of the shared `credentials.js` helper the project already built for this. *(Medium)*
5. **[STR-01]** `.DS_Store` files were committed to git — harmless but a sign nothing is cleaning the repo before commits. *(Low, but 1-line fix — done as part of this audit)*

## What this audit did NOT do

It did not change any test logic, add missing tests, or delete/merge the duplicate `*-test-plan.md` files. Those are flagged with suggested fixes in the category reports so they can be reviewed and greenlit individually — fixing 15 spec files' worth of `waitForTimeout` calls, for instance, is a real piece of work that deserves its own change, not a drive-by edit bundled into a structure cleanup.
