# ScoreFit E2E Testing Documentation

This directory contains the End-to-End (E2E) testing suite for the ScoreFit application, powered by [Playwright](https://playwright.dev/).

---

## Suite Structure

The E2E test files are organized under the [tests/](file:///c:/appspade%20technologies/scorefit-e2e/tests) folder. They range from simple navigation validation demos to complete business flows.

### 1. General Playground & Practice Specs
*   **[02_GoogleValidation.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/02_GoogleValidation.spec.js)**: Validates basic browser context launch, title verification, and URL assertions.
*   **[03_NavigationCommand.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/03_NavigationCommand.spec.js)**: Demonstrates usage of browser control instructions like `page.goBack()`, `page.goForward()`, and `page.reload()`.
*   **[04_LocatorDemo_1.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/04_LocatorDemo_1.spec.js)**: Demonstrates utilizing absolute and relative XPath selectors to fill forms, trigger clicks, and verify post-interaction page URLs (e.g., standard login flow on SauceDemo).

### 2. ScoreFit Business Flow Specs
*   **[04_ScorefitBussiness.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/04_ScorefitBussiness.spec.js)**:
    *   *Test 1 (Authentication Error)*: Verifies the signup flow fails gracefully when an account with a duplicate email address (`Testdemo@gmail.com`) is submitted, checking for the warning text: `An account with this email already exists.`
    *   *Test 2 (Add Member)*: Navigates to `/members`, clicks "Add Member", inputs dynamic details, selects gender option via UI dropdown selection, handles "Start a sale" modal dismissal, and asserts listing presence.
*   **[05_ScorefitBussiness2.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/05_ScorefitBussiness2.spec.js)**:
    *   Adds automated sign-in routines before E2E operations.
    *   Authenticates with username `som.live2023@gmail.com` and password, checks the "Keep me signed in" preference, navigates to the members dashboard, and executes the "Add Member" flow.
*   **[06_final.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/06_final.spec.js)** (Production Suite):
    The most robust, production-ready specification. Features included:
    *   **Smart Auth Redirection**: Runs a race condition to detect if the user session is already active or if sign-in is required, reducing redundant logins.
    *   **Form Validation Testing**: Fills the phone number field with an invalid 5-digit number, clicks submit, and asserts that the error message `Phone must be at least 10 digits` is displayed to the user.
    *   **Happy Path Execution**: Clears the invalid phone field, populates a dynamically generated 10-digit number, enters name, date of birth, gender, email, and location info, then successfully submits.
    *   **Dynamic Modals & Assertions**: Handles the subsequent "Start a sale" modal by selecting "Not Now", and utilizes search filtration to isolate the created record, asserting its attachment and visibility in the DOM.

---

## Configuration Details

The test runner is configured via **[playwright.config.js](file:///c:/appspade%20technologies/scorefit-e2e/playwright.config.js)**:
*   **Parallel Execution**: Enabled (`fullyParallel: true`) to minimize test execution time.
*   **Retries**: Retries are configured for CI builds (2 retries) to eliminate noise from transient flakiness.
*   **Environments**: Configured to run across major engines: Chromium, Firefox, and WebKit (Safari).
*   **Reporting**: HTML-based execution logs (`reporter: 'html'`) are generated locally inside `/playwright-report/`.

---

## Running the Tests

### Prerequisites
*   Node.js (v18+)
*   Install dependencies:
    ```bash
    npm install
    ```
*   Install browser binaries:
    ```bash
    npx playwright install
    ```

### Command Reference

| Command | Action |
|---|---|
| `npx playwright test` | Run all specs across Chromium, Firefox, and WebKit |
| `npx playwright test tests/06_final.spec.js` | Run only the production/final suite |
| `npx playwright test --project=chromium` | Run tests on Chromium only |
| `npx playwright test --ui` | Launch Playwright Interactive UI Mode |
| `npx playwright test --debug` | Run tests in Inspector/Debug Mode step-by-step |
| `npx playwright show-report` | Display the latest HTML test report |

---

## Best Practices & Troubleshooting

1.  **Stuck Progress Bars**: If the ScoreFit application's initial loading progress bar hangs, `06_final.spec.js` contains a fallback recovery block to refresh (`page.reload()`) and retry waiting.
2.  **Element Overlapping**: Some tests use `.scrollIntoViewIfNeeded()` before asserting visibility to prevent layout rendering shifts from failing assertions.
3.  **Local Secrets**: Keep credentials or sensitive information outside the tests by configuring environment variables via standard `.env` configuration (e.g., using `process.env.TEST_USERNAME`).
