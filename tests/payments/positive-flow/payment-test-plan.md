# ScoreFit PaymentPage Positive Flow E2E Test Plan

## 1. Objectives
Validate all standard positive interactions on the Payments page of the ScoreFit application, ensuring:
- Payment records can be searched successfully using customer name, phone number, and order number.
- Payment method tabs (All, Cash, UPI, Others) filter the grid correctly to show relevant payments.
- Invoice details can be opened and viewed from the payments list without errors.

---

## 2. Scope
This test plan covers E2E UI automation on `https://scorefit-dev.web.app/payments`. It is restricted to positive flows (expected success paths) under valid authorization.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-POS-PAYMENT-01** | Search Payments | Enter a valid customer name, phone number, and order number into the search bar. | The payments table updates to show only matching payment records. |
| **TC-POS-PAYMENT-02** | Filter Payments by Method | Click on individual payment method tabs (Cash, UPI, Others). | Table displays only payments matching the selected method. |
| **TC-POS-PAYMENT-03** | View Payment Invoice Details | Click the "View invoice" action button on a payment row. | Invoice modal opens successfully, displaying matching order details and amounts. |

---

## 4. Test Configuration & Environment
- **Target URL**: `https://scorefit-dev.web.app/payments`
- **Automation Framework**: Playwright JS
- **Config file**: [Payment_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/PaymentPage/PositiveFlow/Payment_config.js)
- **Credential Role**: Administrator

---

## 5. Execution Instructions
Run from the root directory:
```bash
npx playwright test MyWork/PaymentPage/PositiveFlow/Payment_positive.spec.js
```
