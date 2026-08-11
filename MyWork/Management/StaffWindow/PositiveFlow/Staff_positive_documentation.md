# ScoreFit Live Staff Management Positive Flow Documentation

This document outlines the Playwright end-to-end (E2E) automation test script defined in [Staff_positive.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/StaffWindow/PositiveFlow/Staff_positive.spec.js).

## Overview
The script automates the creation of a new staff member profile on the ScoreFit live site. It performs:
1. User login using credentials configured in `Staff_config.js`.
2. Navigation to the Staff Directory page (`https://scorefit-dev.web.app/staff`).
3. Form population using randomized dynamic inputs to ensure uniqueness (Name, Phone number, and Email).
4. Selection of the staff member's role (e.g., `trainer`).
5. Staff record submission and verification of listing validation.

---

## Configuration
The test uses dynamic configuration values defined in [Staff_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/StaffWindow/PositiveFlow/Staff_config.js):
- **urls**: Sign-in page and Staff page.
- **credentials**: Administrator username and password.
- **staff**: Dynamic Name, Phone, and Email details suffixed with timestamp-derived keys to prevent duplicates.

---

## Automated Steps

### 1. Sign In (`/signin`)
- Opens browser session and navigates to the sign-in URL.
- Enters administrative credentials and submits.
- Waits for redirection to the home/dashboard page.

### 2. Navigate to Staff Directory (`/staff`)
- Accesses the `/staff` webpage directly.
- Waits for existing records to load.

### 3. Add Staff Form Population
- Clicks the **"Add Staff"** button to open the form modal.
- Populates:
  - **Name**: Randomized alphabet strings.
  - **Phone number**: Valid 10-digit number.
  - **Email**: Unique email format.
  - **Role**: Selects "trainer" role from the options combobox.

### 4. Verification & Validation
- Clicks the **"Save"** button to submit.
- Awaits closure of the dialog and checks that the newly created staff member's name appears as a record in the directory grid.

---

## Execution Command

To execute this test case from the project root:

```bash
npx playwright test MyWork/StaffWindow/PositiveFlow/Staff_positive.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/StaffWindow/PositiveFlow/Staff_positive.spec.js --ui
```
