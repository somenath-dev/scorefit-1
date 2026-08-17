# ScoreFit Order Page Edge Flow E2E Test Plan

## 1. Objectives
Validate the resilience of the ScoreFit POS and Order management interfaces against edge case scenarios, ensuring:
- Race conditions (like double-clicking checkout) are prevented.
- Inputting boundary mathematical values (`0`, extreme decimals) is safely processed or rounded.
- State management remains intact when toggling checkout options (like payment modes).

---

## 2. Scope
This test plan covers E2E UI automation on the POS checkout side sheet (triggered from `https://scorefit-dev.web.app/members`) and the main orders ledger (`https://scorefit-dev.web.app/orders`). It focuses on extreme inputs and UI state stress testing.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-ORDER-01** | Rapid Double Click Checkout | Rapidly click the "Complete Sale" button. | Button is disabled after first click; only one transaction is processed. |
| **TC-EDGE-ORDER-02** | Zero Amount Validation | Input `0` for price override and partial payment amount. | Form validates safely; processes as a free or unpaid order depending on business logic. |
| **TC-EDGE-ORDER-03** | Payment Mode State Reset | Toggle between Partial, Unpaid, and Full payment modes after inputting a partial value. | Internal state is correctly reset to prevent incorrect payloads. |
| **TC-EDGE-ORDER-04** | Decimal Boundary Discount | Input a discount value with extreme decimal precision (e.g. `10.9999`). | Value is truncated/rounded to 2 decimal places, and math remains accurate. |
| **TC-EDGE-ORDER-05** | Order Ledger Boundary Search | Search orders using strings > 255 chars or pure whitespace. | Data grid handles the search safely without freezing. |

---

## 4. Test Configuration & Environment
- **Target URLs**: `https://scorefit-dev.web.app/members` (POS origin) and `/orders`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/orders/edge-flow/order-edge-config.js` (To be created)
- **Credential Role**: Administrator

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/orders/edge-flow/order-edge.spec.js
```
