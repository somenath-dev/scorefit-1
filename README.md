# ScoreFit End-to-End (E2E) Test Suite

End-to-end tests for the ScoreFit application (https://scorefit-dev.web.app/), written in JavaScript with [Playwright](https://playwright.dev/). The repository also holds the business specifications and the manual QA checklists.

## Getting started

### 1. Install
Requires Node.js 18 or later.
```bash
npm ci
npx playwright install
```

### 2. Configure
```bash
cp .env.example .env
```

| Variable | Used for |
| :--- | :--- |
| `BASE_URL` | App URL. Defaults to `https://scorefit-dev.web.app`. Many feature configs hardcode the dev URL and ignore this. |
| `SCOREFIT_EMAIL`, `SCOREFIT_PASSWORD` | Sign-in account for the tests. Without them, tests that use the shared credentials file cannot sign in. |
| `CRM_MEMBER_STATUS` | Optional, attendance tests: `any`, `all` (default), `active`, `inactive`, or `expired`. |
| `CRM_STAFF_STATUS` | Optional, attendance tests: staff status filter. Default `active`. |
| `JIRA_BASE_URL`, `JIRA_USER_EMAIL`, `JIRA_API_TOKEN` | Optional. Turn on the [Jira reporter](#reports). |
| `JIRA_PROJECT_KEY` | Optional. Read by the reporter but does not affect which issues are updated. |

**Some tests read `.env.example` directly and ignore `.env`:** `attendance`, `members`, `membership-plan`, `product-catalog`, `payments/edge-flow`, `service-plan/positive-flow`, and the `positive`, `negative`, and `edge` flows of `staff`.

### 3. Run tests

The tests create and change data in the shared dev workspace. Read the [safety notes](final-checklist/README.md#automated-testing) first.

```bash
npm run test:members -- --project=chromium                       # one feature
npx playwright test tests/orders/edge-flow/ --project=chromium   # one flow
npx playwright test tests/members/ --project=chromium --grep "TC-POS-MEMBER-01"   # one test
npx playwright test tests/members/ --project=chromium --list --reporter=list      # list only, run nothing
npm run test:ui                                                  # interactive UI mode
```

- **Browser:** without `--project=chromium`, every test runs in Chromium, Firefox, and WebKit, and creates its data three times.
- **Listing tests:** `--list` prints nothing without `--reporter=list`, because the config sets only the HTML and Jira reporters.
- **Folder paths:** keep the trailing `/`. Without it, `tests/members` also matches `tests/membership-plan`.

## Test suites

Test counts are per browser. They show that the tests load, not that they pass.

| Feature | Script | Tests |
| :--- | :--- | -: |
| Attendance | `test:attendance` | 11 |
| Members | `test:members` | 13 |
| Membership plans | `test:membership-plan` | 8 |
| Product catalog | `test:product-catalog` | 4 |
| Service plans | `test:service-plan` | 9 |
| Orders | `test:orders` | 12 |
| Payments | `test:payments` | 10 |
| Staff | `test:staff` | 13 |
| Sign-in | `test:sign-in` | 17 |
| Sign-up | `test:sign-up` | 16 |
| Authentication | `test:authentication` | 5 |
| Tenant management | `test:tenant-management` | 15 |
| **Total** | `npm test` | **133** |

If any selected spec fails to load, Playwright runs none of the selected tests.

## Structure

```
tests/
  <feature>/
    positive-flow/          # happy path
    negative-flow/          # validation and error cases
    edge-flow/              # boundary cases
      *.spec.js             # the tests
      *-config.js           # URLs and test data (not in every folder)
      *-documentation.md    # test case details (not in every folder)
      *-test-plan.md        # test plan (not in every folder)
    <feature>.page.js       # page object (attendance and members only)
  support/credentials.js    # shared sign-in details, read from .env
reporters/jira-reporter.js  # posts results to Jira
docs/                       # business specifications and audits
final-checklist/            # manual QA checklists for 20 modules
.agents/skills/             # AI agent instructions for writing and reviewing tests
```

- `tests/staff/` also has `my-flow/`, an inactive-trainer scenario.
- `tests/product-catalog/` has only `positive-flow/`.
- `tests/authentication/` has a spec only for `edge-flow/`; the other two flows have test plans only.
- The tenant management folder is spelled `tests/tenentmanagement/`.

## Reports

- **HTML report:** open the last run with `npm run report`. Screenshots are saved for every test, and videos for failed tests.
- **Jira:** when the Jira variables are set, a test with an issue key in its title, such as `[SF-123]`, adds a comment and its attachments to that issue. No current test title has a key.

## Known issues

- **Credentials in Git:** `.env.example` and several feature configs contain sign-in details. Because some tests read `.env.example` directly, replacing its values with placeholders will break them until they read `.env`.
- **Checklist automation status:** the checklists cite tests from another project. See the [checklist README](final-checklist/README.md).

## Documentation

- [Business specifications](docs/business-specification/): expected behavior by module. Start with [SUMMARY.md](docs/business-specification/SUMMARY.md).
- [QA checklists](final-checklist/README.md): 1,073 manual test cases across 20 modules.
- [Audits](docs/audits/): dev backlog report and staff payroll audit.
