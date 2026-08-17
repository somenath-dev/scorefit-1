# ScoreFit PaymentPage Negative Flow E2E Documentation

This documentation covers the negative flows, validation rules, and error-handling scenarios for the Payments ledger page (`https://scorefit-dev.web.app/payments`).

## Overview
These scenarios verify the system's behavior when encountering invalid search queries, missing data, and unauthorized access attempts on the Payments page.

---

## Automated Test Scenarios

### 1. TC-NEG-PAYMENT-01: Search Payments with No Matching Results
- **Objective**: Verify that the table correctly handles a search query that yields no results.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**: 
  - Access the `/payments` page.
  - Enter a non-existent customer name, phone number, or random string (e.g., `XYZNonExistent123`) in the search field.
- **Expected Client-Side Behavior**: The payments table updates to an empty state, displaying a message such as "No rows" or "No records found".

### 2. TC-NEG-PAYMENT-02: Search Payments with Special Characters
- **Objective**: Ensure the search functionality does not break or throw unhandled exceptions when special characters are used.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Enter special characters like `!@#$%^&*()` in the search field.
- **Expected Client-Side Behavior**: The system safely processes the query and returns no matching records (or specific matches if the special characters were used in a valid context). The UI remains stable without crashing.

### 3. TC-NEG-PAYMENT-03: View Payment Invoice for Cancelled/Voided Payment
- **Objective**: Verify that the invoice preview handles voided or refunded payments gracefully.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Locate a row in the payments table corresponding to a voided or fully refunded payment.
  - Click the **View invoice** button.
- **Expected Client-Side Behavior**: The invoice modal opens successfully, but prominently displays a "Voided" or "Refunded" status badge, ensuring financial transparency.

### 4. TC-NEG-PAYMENT-04: Unauthorized Access to Payments Page
- **Objective**: Prevent users without adequate permissions from accessing the payment ledger.
- **Pre-condition**: Logged in as a restricted staff member without `payments:read` permissions.
- **Action**:
  - Attempt to navigate directly to `/payments`.
- **Expected Server-Side / Client-Side Behavior**: Access is blocked. The user is redirected to a safe dashboard or a `403 Forbidden` error page is displayed.

---

## Execution Command

When the negative test script is implemented, run it from the project root using:
```bash
npx playwright test tests/payments/negative-flow/payment-negative.spec.js
```
