# ScoreFit Live Service Page Positive Flow Documentation

This document outlines the design and test cases for the positive flows corresponding to the Playwright end-to-end (E2E) automation test suite for **Service/Session Plans**.

---

## 📋 Scenarios Overview

These scenarios verify standard, successful workflows on the Service Plan Creation form to ensure that valid configurations are persisted and visible in the Management system.

---

## ⚡ Service/Session Plan Positive Scenarios

These test cases cover creation of different Service Plan configurations.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-POS-SERVICE-01** | Create Validity-Only Service Plan | 1. Navigate to `/signin` and log in. <br> 2. Navigate to `/session-plans`. <br> 3. Click "Add Service". <br> 4. Fill in dynamic name, validity (days), price. <br> 5. Select membership 'Not Required' and gym access 'Grant access during service'. <br> 6. Ensure session count toggle is OFF. <br> 7. Click "Save". | Service plan is successfully created and appears in the list view. | **High** |
| **TC-POS-SERVICE-02** | Create Session-Count-Based Service Plan | 1. Navigate to `/signin` and log in. <br> 2. Navigate to `/session-plans`. <br> 3. Click "Add Service". <br> 4. Fill in dynamic name, validity (days), price. <br> 5. Select membership 'Required' and gym access 'None'. <br> 6. Enable session count toggle and fill number of sessions (12). <br> 7. Click "Save". | Session-based service plan is successfully created and appears in the list view. | **High** |

---

## Execution Command

To run the positive test suite from the project root:

```bash
npx playwright test MyWork/ServicePage/positiveFlow/Service_positive.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/ServicePage/positiveFlow/Service_positive.spec.js --ui
```
