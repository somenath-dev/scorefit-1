# ScoreFit Live Staff Management Positive Flow Documentation

This document outlines the Playwright end-to-end (E2E) automation test script defined in [staff-positive.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/staff/positive-flow/staff-positive.spec.js).

## Test Case

| ID | Title | Steps | Expected |
| --- | --- | --- | --- |
| `TC-POS-STAFF-01` | Verify successful staff creation and listing | Sign in → ensure `Main Branch` → open `/staff` → click **Add Staff** → fill required **Name**, **Phone**, **Role** → click **Save and Continue** → click **Skip payroll** → search in Staff directory | Dialog closes after skipping payroll and the created staff member appears in the Staff directory grid. |

## Configuration
The test uses configuration values defined in [staff-config.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/staff/positive-flow/staff-config.js) (loaded from [.env.example](file:///c:/appspade%20technologies/scorefit-e2e/.env.example)):
- **urls**: Sign-in page (`${baseUrl}/signin`) and Staff page (`${baseUrl}/staff`).
- **credentials**: `SCOREFIT_EMAIL` and `SCOREFIT_PASSWORD`.
- **staff**: Dynamic `name`, `role`, `phone`, and `email` details to prevent duplicates.

## Execution Command

```bash
npx playwright test tests/staff/positive-flow/staff-positive.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test tests/staff/positive-flow/staff-positive.spec.js --ui
```
