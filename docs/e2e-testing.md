# ScoreFit E2E Testing Documentation

End-to-end suite for [https://scorefit-dev.web.app/](https://scorefit-dev.web.app/), built on [Playwright](https://playwright.dev/). Every spec below lives under `tests/` and is picked up automatically by `playwright.config.js` (`testDir: 'tests'`, `testMatch: **/*.spec.js`).

---

## Suite Structure

Each feature gets its own folder under `tests/`, split into flow subfolders. Every spec ships with a sibling `*-config.js` (URLs + test data) and a `*-documentation.md` (test case breakdown):

| Feature | Path | Flows |
|---|---|---|
| Sign In | `tests/sign-in/` | positive-flow, negative-flow |
| Sign Up | `tests/sign-up/` | positive-flow, negative-flow |
| Members | `tests/members/` | positive-flow |
| Membership Plans | `tests/membership-plan/` | positive-flow, negative-flow, edge-flow (docs only, no spec yet) |
| Service Plans | `tests/service-plan/` | positive-flow, negative-flow, edge-flow (docs only, no spec yet) |
| Staff | `tests/staff/` | positive-flow, negative-flow, my-flow |
| Attendance | `tests/attendance/` | positive-flow |
| Orders | `tests/orders/` | positive-flow, negative-flow (docs only, no spec yet) |
| Payments | `tests/payments/` | positive-flow |

`tests/support/credentials.js` holds the shared login used across specs, sourced from `SCOREFIT_EMAIL` / `SCOREFIT_PASSWORD` env vars (falls back to the known dev-tenant login if unset). Attendance specs log into a separate tenant account via `SCOREFIT_ATTENDANCE_EMAIL` / `SCOREFIT_ATTENDANCE_PASSWORD`. See `.env.example`.

Test cases follow a `TC-<TYPE>-<FEATURE>-<NN>` id convention (e.g. `TC-POS-ATT-01`, `TC-NEG-STAFF-02`) — grep this file's linked `*-documentation.md` per feature for the full case list and expected behavior.

### `archive/`
Kept for reference, **not executed** (outside `testDir`):
- `legacy-poc-tests/` — earlier Page Object Model rewrite of the same flows (`tests/helpers/pages.js` had a `LoginPage`/`MembersPage`/`POSPage` pattern worth revisiting if the suite moves to POM).
- `qa-checklist/` — separate member-form-validation checklist suite (happy/edge/negative).
- `playground/` — early non-ScoreFit Playwright practice specs (Google, SauceDemo demos).
- `debug-scripts/` — one-off DOM-inspection / manual-punch scripts with no assertions.

---

## Configuration Details

`playwright.config.js`:
- `testDir: 'tests'` — only the real suite runs; `archive/` is excluded.
- `baseURL`: `https://scorefit-dev.web.app`, overridable via `BASE_URL` env var.
- Credentials loaded from `.env` via `dotenv` (see `.env.example`).
- **Parallel execution**: `fullyParallel: true`.
- **Retries**: 2 on CI, 0 locally.
- **Browsers**: Chromium, Firefox, WebKit.
- **Reporting**: HTML report in `/playwright-report/` (`npm run report` to view).

---

## Running the Tests

### Prerequisites
```bash
npm install
npx playwright install
cp .env.example .env   # fill in real credentials
```

### Command Reference

| Command | Action |
|---|---|
| `npm test` | Run the full suite across Chromium, Firefox, WebKit |
| `npm run test:members` | Run only the members feature folder |
| `npx playwright test tests/sign-in` | Run a specific feature folder directly |
| `npx playwright test --project=chromium` | Run on Chromium only |
| `npx playwright test --ui` | Launch Playwright Interactive UI Mode |
| `npx playwright test --debug` | Step-by-step Inspector/Debug Mode |
| `npm run report` | Display the latest HTML test report |

---

## Known Gaps

- `membership-plan/edge-flow`, `service-plan/edge-flow`, and `orders/negative-flow` have documentation but no automated spec yet — see their `*-documentation.md` for what's planned.
- No CI workflow wired up yet despite the config already branching on `process.env.CI`.
- Specs log in independently per test rather than sharing an authenticated `storageState` — slower but self-contained; revisit if suite runtime becomes a problem.

## Best Practices & Troubleshooting

1. **Stuck progress bars**: several specs retry with `page.reload()` if the app's loading indicator doesn't clear within ~8s.
2. **Element overlapping**: use `.scrollIntoViewIfNeeded()` before visibility assertions to avoid layout-shift flakiness.
3. **Secrets**: never hardcode credentials in a spec or config file — read them from `tests/support/credentials.js` or `process.env` instead, and keep `.env` out of git (already gitignored).
