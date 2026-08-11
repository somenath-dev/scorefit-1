# QA Audit Changelog

One line per audit run. Full detail for each run lives in `latest/` (overwritten each run — copy it aside first if you need to diff two runs by hand; `findings.json`'s `id`s are stable across runs for that purpose).

| Date | High | Medium | Low | Total | Notes |
|---|---|---|---|---|---|
| 2026-08-11 | 5 | 8 | 6 | 19 | First audit. Fixed inline: `.DS_Store` tracking (STR-01), added `docs/qa-audit/` (STR-05), added `.agents/skills/README.md` (STR-03). Everything else open — see `latest/00-summary.md`. |
| 2026-08-11 | — | — | — | — | Moved audit output from top-level `reports/qa-audit/` to `docs/qa-audit/` — sat next to Playwright's own auto-generated `playwright-report/`/`test-results/` and read as a third copy of the same thing. |
