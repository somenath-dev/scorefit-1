# ScoreFit Live Staff Management Negative Flow Documentation

This document outlines the design and test cases for the negative flows corresponding to the Playwright end-to-end (E2E) automation test suite for **Staff Management**.

---

## 📋 Scenarios Overview

These scenarios test inputs and constraints on the Staff Creation form to verify that the application rejects invalid data, blocks submissions, and displays appropriate validation error feedback.

---

## ⚡ Staff Form Validation Scenarios

These test cases cover validations on the Add Staff dialog form.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-STAFF-01** | Missing Staff Name | 1. Navigate to `/staff`. <br> 2. Click "Add Staff". <br> 3. Leave the staff name field empty. <br> 4. Fill in a valid phone number. <br> 5. Click "Save". | Submission is blocked; staff name input displays validation error: "Name is required." | **High** |
| **TC-NEG-STAFF-02** | Invalid Phone Length | 1. Navigate to `/staff`. <br> 2. Click "Add Staff". <br> 3. Enter a valid name. <br> 4. Enter a 9-digit or 11-digit phone number. <br> 5. Click "Save". | System blocks creation and displays validation warning: "Phone must be exactly 10 digits." | **High** |
| **TC-NEG-STAFF-03** | Invalid Email Format | 1. Navigate to `/staff`. <br> 2. Click "Add Staff". <br> 3. Enter a valid name. <br> 4. Enter `staff#domain.com` in the email field. <br> 5. Click "Save". | Form validation error: "Please enter a valid email address." or native validation prevents submission. | **Medium** |

---

## Execution Command

To run the negative test suite from the project root:

```bash
npx playwright test MyWork/StaffWindow/NegativeFlow/Staff_negative.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/StaffWindow/NegativeFlow/Staff_negative.spec.js --ui
```
