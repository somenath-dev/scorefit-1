# ScoreFit Live Membership Plan Positive Flow Documentation

This document outlines the Playwright end-to-end (E2E) automation test script defined in [Membership_positive.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/MemberShipPlan/positiveFlow/Membership_positive.spec.js).

## Overview
The script automates the creation of a new Membership Plan on the ScoreFit live site. It performs:
1. User login using credentials configured in [Membership_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/MemberShipPlan/positiveFlow/Membership_config.js).
2. Navigation to the Plans page (`https://scorefit-dev.web.app/plans`).
3. Form population using randomized dynamic inputs to ensure uniqueness (Plan Name, Duration, and Price).
4. Plan record submission and verification of listing validation.

---

## Configuration
The test uses dynamic configuration values defined in [Membership_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/MemberShipPlan/positiveFlow/Membership_config.js):
- **urls**: Sign-in page and Plans page.
- **credentials**: Administrator username and password.
- **plan**: Dynamic Name, Duration (days), and Price details suffixed with random/timestamp keys to prevent duplicates.

---

## Automated Steps

### 1. Sign In (`/signin`)
- Opens browser session and navigates to the sign-in URL.
- Enters administrative credentials and submits.
- Waits for redirection to the home/dashboard page.

### 2. Navigate to Plans (`/plans`)
- Accesses the `/plans` webpage directly.
- Waits for existing records to load.

### 3. Add Plan Form Population
- Clicks the **"Add Plan"** button to open the form.
- Populates:
  - **Plan Name**: Unique dynamic name.
  - **Duration (days)**: Number of days the plan is valid.
  - **Price**: Plan purchase cost.

### 4. Verification & Validation
- Clicks the **"Save"** button to submit.
- Awaits closure of the dialog and checks that the newly created plan's name appears as a record in the plans listing.

---

## Execution Command

To execute this test case from the project root:

```bash
npx playwright test MyWork/MemberShipPlan/positiveFlow/Membership_positive.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/MemberShipPlan/positiveFlow/Membership_positive.spec.js --ui
```
