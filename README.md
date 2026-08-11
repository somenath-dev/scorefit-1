# ScoreFit End-to-End (E2E) Test Suite

This repository contains the end-to-end testing suite for the ScoreFit application, written in JavaScript/TypeScript using **Playwright**.

## Getting Started

### 1. Installation
Install project dependencies:
```bash
npm install
```

Install Playwright-specific browser binaries (Chromium, Firefox, WebKit):
```bash
npx playwright install
```

### 2. Running Tests
Run all test specifications:
```bash
npx playwright test
```

Run a specific test file:
```bash
npx playwright test tests/06_final.spec.js
```

Run tests in Playwright's interactive UI mode (highly recommended for debugging):
```bash
npx playwright test --ui
```

---

## Documentation

For full details on the test suites, configurations, testing strategies, validation test cases, and troubleshooting tips, refer to the E2E testing guide:
👉 **[ScoreFit E2E Testing Documentation](file:///c:/appspade%20technologies/scorefit-e2e/docs/e2e-testing.md)**
