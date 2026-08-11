# ScoreFit PaymentPage Positive Flow E2E Documentation

This documentation covers the Playwright E2E automation script defined in [Payment_positive.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/PaymentPage/PositiveFlow/Payment_positive.spec.js).

## Overview
The script automates user sign-in and verifies the happy path user interactions on the ScoreFit Payments page (`https://scorefit-dev.web.app/payments`). It is split into three main test cases:
1. **TC-POS-PAYMENT-01**: Search Payments.
2. **TC-POS-PAYMENT-02**: Filter Payments by Method.
3. **TC-POS-PAYMENT-03**: View Payment Invoice Details.

---

## Configuration
All test variables and parameters are located in [Payment_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/PaymentPage/PositiveFlow/Payment_config.js):
- **urls**: Links for login and payments page.
- **credentials**: Admin log in email and password.
- **search**: Search query parameters (name, phone, order number) to verify filter functionality.

---

## Automated Test Cases

### 1. TC-POS-PAYMENT-01: Search Payments
- **Pre-condition**: Logged in to ScoreFit.
- **Action**: 
  - Access the `/payments` page.
  - Enter a customer name in the search field.
  - Verify that only rows with that customer name are displayed.
  - Clear the search and search by phone number.
  - Clear the search and search by order number.
- **Verification**: Ensure the searched payment details are correctly displayed in the table.

### 2. TC-POS-PAYMENT-02: Filter Payments by Method
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Click on the **Cash** tab.
  - Click on the **UPI** tab.
  - Click on the **Others** tab.
- **Verification**: Ensure the payment method shown in the table rows matches the selected filter tab (e.g. `cash`, `upi`, or other valid methods).

### 3. TC-POS-PAYMENT-03: View Payment Invoice Details
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Locate the first row in the payments table.
  - Click the **View invoice** button (aria-label "View invoice").
- **Verification**: Assert that the invoice modal/dialog opens and displays details matching the order / invoice reference.

---

## Execution Command

Run the payment page positive tests from the project root using:
```bash
npx playwright test MyWork/PaymentPage/PositiveFlow/Payment_positive.spec.js
```

To run in UI Mode:
```bash
npx playwright test MyWork/PaymentPage/PositiveFlow/Payment_positive.spec.js --ui
```
