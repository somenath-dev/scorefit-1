# ScoreFit PaymentPage Negative Flow E2E Test Plan

## 1. Objectives
Validate all negative interactions and boundary conditions on the Payments ledger page of the ScoreFit application, ensuring:
- Search gracefully handles empty states and invalid/special characters without crashing.
- Invoice views correctly reflect the status of voided or refunded transactions.
- Access control (RBAC) securely blocks unauthorized staff from viewing financial ledgers.

---

## 2. Scope
This test plan covers E2E UI automation on `https://scorefit-dev.web.app/payments`. It focuses specifically on negative flows, error handling, and empty states.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-NEG-PAYMENT-01** | Search Payments - No Results | Search for a non-existent customer or order ID. | The payments table displays an empty state ("No rows found"). |
| **TC-NEG-PAYMENT-02** | Search Payments - Special Chars | Search using special character strings. | Safely handled without UI crashes; shows empty state if no match. |
| **TC-NEG-PAYMENT-03** | View Voided Invoice Details | Click "View invoice" on a voided/refunded payment record. | Invoice modal opens and clearly indicates the "Voided" or "Refunded" status. |
| **TC-NEG-PAYMENT-04** | Unauthorized Access | Attempt to access the page using a role without `payments:read`. | Redirected or blocked with a 403 Forbidden message. |

---

## 4. Test Configuration & Environment
- **Target URL**: `https://scorefit-dev.web.app/payments`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/payments/negative-flow/payment-negative-config.js` (To be created)
- **Credential Roles**: Administrator (for TC 01-03), Restricted Staff (for TC 04).

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/payments/negative-flow/payment-negative.spec.js
```
