# ScoreFit Live Membership Plan Negative Flow Documentation

This document outlines the design and test cases for the negative flows corresponding to the Playwright end-to-end (E2E) automation test suite for **Membership Plans**.

---

## 📋 Scenarios Overview

These scenarios test inputs and constraints on the Membership Plan Creation form (located at `/plans`) to verify that the application rejects invalid data, blocks submissions, and displays appropriate validation error feedback.

---

## ⚡ Membership Plan Form Validation Scenarios

These test cases cover validations on the Add Plan dialog form.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-MEMBERSHIP-01** | Missing Plan Name | 1. Navigate to `/plans`. <br> 2. Click "Add Plan". <br> 3. Leave the plan name field empty. <br> 4. Fill in valid duration (days) and price. <br> 5. Click "Save". | Submission is blocked; plan name input displays validation error. | **High** |
| **TC-NEG-MEMBERSHIP-02** | Zero or Negative Duration | 1. Navigate to `/plans`. <br> 2. Click "Add Plan". <br> 3. Enter a valid plan name and price. <br> 4. Enter `0` or a negative value (e.g., `-10`) in "Duration (days)". <br> 5. Click "Save". | System blocks creation and displays validation error. | **High** |
| **TC-NEG-MEMBERSHIP-03** | Negative Price | 1. Navigate to `/plans`. <br> 2. Click "Add Plan". <br> 3. Enter a valid plan name and duration (days). <br> 4. Enter a negative value (e.g., `-500`) in the price field. <br> 5. Click "Save". | System blocks creation and displays validation error. | **High** |
| **TC-NEG-MEMBERSHIP-04** | Missing Duration or Price | 1. Navigate to `/plans`. <br> 2. Click "Add Plan". <br> 3. Enter a valid plan name. <br> 4. Leave "Duration (days)" or "Price" empty. <br> 5. Click "Save". | System blocks creation and displays validation error. | **High** |

---

## Execution Command

When negative test scripts are implemented, they can be run using:

```bash
npx playwright test MyWork/MemberShipPlan/NegativeFlow/Membership_negative.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/MemberShipPlan/NegativeFlow/Membership_negative.spec.js --ui
```
