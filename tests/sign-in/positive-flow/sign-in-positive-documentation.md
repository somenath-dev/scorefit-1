# ScoreFit Live End-to-End Automation Flow 2 Documentation

This document outlines the Playwright end-to-end (E2E) automation test script defined in [SignIn1_positive.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/SignIn/PositiveFlow/SignIn1_positive.spec.js).

## Overview
The script automates a comprehensive user workflow on the ScoreFit live site, simulating:
1. Signing in with an existing account.
2. Creating a new department.
3. Adding a new staff member (trainer role) and assigning them to the department.
4. Creating a new service/session plan and designating the new staff member as the default trainer.
5. Creating a new member profile.
6. Processing a point-of-sale (POS) checkout for the member with the newly created service plan and verifying successful payment invoice generation.

## Configuration
The test uses dynamic and randomized data supplied by [SignIn1_config2.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/SignIn/PositiveFlow/SignIn1_config2.js) to avoid data collisions on the live database. Suffixes based on timestamps and random character sequences are generated for:
- Department Name
- Staff Name & Email
- Service Plan Name
- Member Name, Email, & Details

## Automated Steps

### 1. Sign In (`/signin`)
- Navigates to the sign-in URL.
- Fills in the administrator/business owner email and password (from `config.credentials`).
- Checks "Keep me signed in" if the option is visible.
- Submits the credentials and waits for redirection to the members page (`/members`) or dashboards.

### 2. Create Department (`/departments`)
- Navigates to the departments page.
- Clicks **"Add Department"** and waits for the creation dialog.
- Enters a dynamically generated department name.
- Saves/creates the department and saves page screenshots for debugging.

### 3. Create Staff (`/staff`)
- Navigates to the staff directory.
- Clicks **"Add Staff"** and waits for the creation dialog.
- Fills in the staff details (Name, Phone, Email) using dynamic values.
- Selects the **"trainer"** role.
- Selects the newly created department from the dropdown.
- Saves the staff member and verifies they appear in the grid list.

### 4. Create Service Plan (`/session-plans`)
- Navigates to the service plans section and reloads the page to ensure the list of trainers updates.
- Clicks **"Add Service"** / **"Add Plan"**.
- Fills in service details: Name, Duration (Validity in days), Price.
- Sets **"Membership required to purchase"** to "Not Required" and **"Gym access while active"** to "Grant access during service".
- Sets the **"Default trainer (optional)"** to the newly created staff member.
- Saves the service plan.

### 5. Create Member (`/members`)
- Navigates to the member directory.
- Clicks **"Add Member"** and fills in member details: Name, Phone, Date of Birth, Gender, Email, Address, and City.
- Submits the form to create the member.

### 6. POS Checkout & Invoice Generation
- Clicks **"Open POS"** to launch the sale drawer.
- Switches to the **"Services"** tab in the POS drawer.
- Selects the newly created service plan.
- Adds it to the cart and clicks **"Complete Sale"**.
- Verifies that the payment receipt is generated and clicks **"Done"**.

## Execution

To run this test suite via the command line:

```bash
npx playwright test MyWork/SignIn/PositiveFlow/SignIn1_positive.spec.js
```

To run the test with the Playwright UI:
```bash
npx playwright test MyWork/SignIn/PositiveFlow/SignIn1_positive.spec.js --ui
```
