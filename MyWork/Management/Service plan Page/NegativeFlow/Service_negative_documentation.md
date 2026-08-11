# ScoreFit Live Service Page Negative Flow Documentation

This document outlines the design and test cases for the negative flows corresponding to the Playwright end-to-end (E2E) automation test suite for **Service/Session Plans**.

---

## 📋 Scenarios Overview

These scenarios test inputs and constraints on the Service Creation form (located at `/session-plans`) to verify that the application rejects invalid data, blocks submissions, and displays appropriate validation error feedback.

---

## ⚡ Service Form Validation Scenarios

These test cases cover validations on the Add Service dialog form.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-SERVICE-01** | Missing Service Name | 1. Navigate to `/session-plans`. <br> 2. Click "Add Service". <br> 3. Leave the service name field empty. <br> 4. Fill in valid validity and price. <br> 5. Click "Save". | Submission is blocked; service name input displays validation error: "Service name is required." | **High** |
| **TC-NEG-SERVICE-02** | Zero or Negative Validity | 1. Navigate to `/session-plans`. <br> 2. Click "Add Service". <br> 3. Enter a valid service name and price. <br> 4. Enter `0` or a negative value (e.g., `-5`) in "Validity (days)". <br> 5. Click "Save". | System blocks creation and displays validation error: "Validity must be greater than 0." | **High** |
| **TC-NEG-SERVICE-03** | Negative Price | 1. Navigate to `/session-plans`. <br> 2. Click "Add Service". <br> 3. Enter a valid service name and validity. <br> 4. Enter a negative value (e.g., `-100`) in the price field. <br> 5. Click "Save". | System blocks creation and displays validation error: "Price must be greater than or equal to 0." | **High** |
| **TC-NEG-SERVICE-04** | Missing Session Count when Enabled | 1. Navigate to `/session-plans`. <br> 2. Click "Add Service". <br> 3. Fill in name, validity, and price. <br> 4. Toggle "Include sessions" ON. <br> 5. Leave the session count field empty or enter `0`. <br> 6. Click "Save". | System blocks creation and displays validation error: "Number of sessions must be at least 1." | **High** |

---

## Execution command

When negative test scripts are implemented, they can be run using:

```bash
npx playwright test MyWork/ServicePage/NegativeFlow/Service_negative.spec.js
```
