# Security & Secrets Hygiene

| ID | Where | What's wrong (plain language) | Why it matters | Severity | Suggested fix |
|---|---|---|---|---|---|
| SEC-01 | `tests/support/credentials.js` | A real-looking email and password are hardcoded as the fallback value if the `SCOREFIT_EMAIL`/`SCOREFIT_PASSWORD` environment variables aren't set, and this file is committed to git. | Low real risk since it's a dev/test-environment account, not production — but hardcoded credentials in source is a habit worth breaking before it's copied into a context where it does matter. | Low | Remove the hardcoded fallback; make the test suite fail fast with a clear error if the env vars are missing, instead of silently falling back to a baked-in account. |
| SEC-02 | repo root, `.env.example` | Checked — `.env` itself is correctly gitignored and was never committed (verified via `git log -- .env`); `.env.example` correctly contains only empty placeholder keys. | Confirms no real secret leaked through env-file handling. | — | No action needed — listed here as a checked-and-clean item, not a finding. |
