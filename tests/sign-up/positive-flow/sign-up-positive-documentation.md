# ScoreFit Live End-to-End Automation Flow Documentation

This document outlines the Playwright end-to-end (E2E) automation test script defined in [`automationFlow.spec.js`](./automationFlow.spec.js).

## Overview
The script automates the complete user journey on the ScoreFit live site, simulating a new user signing up, creating a business, configuring a membership plan, adding a member, and finally processing a point-of-sale (POS) checkout.

## Configuration
The test uses dynamically generated data provided in [`config.js`](./config.js) to avoid data collisions on the live database. It generates unique suffixes (using timestamps and random characters) to ensure each test run uses fresh data for:
- User Email
- Business Name & ID
- Plan Name
- Member Email & Details

## Automated Steps

### 1. Signup (`/signup`)
- Navigates to the signup page.
- Fills in the email and password (from `config.signup`).
- Checks the terms agreement and submits the form.

### 2. Claim Free Plan Tier (`/pricing`)
- Navigates to the pricing page.
- Selects the **"Get started for free"** option.
- Waits for redirection to the business setup process.

### 3. Setup Gym Business Profile (`/create-business`)
- Fills out the business creation form with dynamic data (Name, ID, Contact Person, Phone, Address).
- Submits the form to create the business profile.
- Verifies successful redirection to the main Dashboard.

### 4. Create Membership Plan (`/plans`)
- Navigates to the Plans management section.
- Clicks **"Add Plan"**.
- Configures a new plan with a dynamic name, set duration, and price.
- Saves the membership plan.

### 5. Create a Member Profile (`/members`)
- Navigates to the Members directory.
- Clicks **"Add Member"**.
- Enters member details (Name, Phone, DOB, Gender, Email, Address, City) using data from `config.member`.
- Submits the form to create the member.

### 6. POS Checkout & Invoice Generation
- Opens the POS (Point of Sale) drawer.
- Selects the newly created membership plan from the list.
- Adds the subscription to the cart and completes the sale.
- Verifies that the successful checkout screen is displayed and a payment invoice receipt is generated.

## Execution
To run this test suite via the command line:

```bash
npx playwright test 30.07.2026/Automation/automationFlow.spec.js
```

To run the test with the Playwright UI:
```bash
npx playwright test 30.07.2026/Automation/automationFlow.spec.js --ui
```
