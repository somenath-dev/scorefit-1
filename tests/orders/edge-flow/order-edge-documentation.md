# ScoreFit Order Page Edge Flow E2E Documentation

This documentation covers the edge cases, boundary conditions, and stress inputs for the POS Checkout and Order Management systems (`https://scorefit-dev.web.app/orders` and the POS side sheet).

## Overview
These scenarios verify the system's resilience against unusual user behaviors, boundary mathematical inputs, and potential race conditions during the checkout process.

---

## Automated Test Scenarios

### 1. TC-EDGE-ORDER-01: Rapid Double Click on "Complete Sale"
- **Objective**: Ensure the system prevents duplicate transactions or double billing when a user rapidly clicks the submission button.
- **Pre-condition**: Logged into ScoreFit; a plan is added to the cart in the POS.
- **Action**: 
  - Fill in all required fields for a sale.
  - Double-click or rapidly click the "Complete Sale" button multiple times before the network request resolves.
- **Expected Client-Side Behavior**: The UI disables the button and shows a loading state after the first click. Only one order and one invoice are generated in the backend.

### 2. TC-EDGE-ORDER-02: Zero Amount Validation (Overrides and Payments)
- **Objective**: Verify how the system handles explicit `0` values in price overrides and partial payments.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Add a plan to the cart.
  - Attempt to override the price to `0` (with a valid reason).
  - Select "Partial" payment mode and enter `0` as the amount paid.
- **Expected Client-Side Behavior**: The system either successfully processes a 100% free order (if business rules allow a `0` price override) or treats a `0` partial payment identically to the "Unpaid" payment mode.

### 3. TC-EDGE-ORDER-03: State Reset on Payment Mode Switching
- **Objective**: Ensure that switching back and forth between payment modes (Full, Partial, Unpaid) clears or correctly restores the state of the payment input field.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Add a plan to the cart.
  - Select **Partial** and input an amount (e.g., ₹500).
  - Switch to **Unpaid**, then switch back to **Partial**.
- **Expected Client-Side Behavior**: The input field should be reset/cleared or handled securely so that hidden leftover states do not corrupt the final transaction payload.

### 4. TC-EDGE-ORDER-04: Decimal Boundary Values in Discount
- **Objective**: Validate the system's floating-point math handling when applying highly precise decimal discounts.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Add a plan to the cart (e.g., ₹5,432).
  - Enter a highly precise decimal discount (e.g., `100.5555`).
- **Expected Client-Side Behavior**: The input field restricts the decimal places to the currency standard (2 places) or rounds the value correctly when calculating the subtotal without breaking the checkout payload.

### 5. TC-EDGE-ORDER-05: Order Ledger Search with Boundary Strings
- **Objective**: Verify the order table's search capability using extremely long strings and whitespace.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Navigate to `/orders`.
  - Input a string of 255+ characters or a string of 20 spaces into the search bar.
- **Expected Client-Side Behavior**: The data grid remains stable and safely processes the query, yielding an empty state without layout breakage.

---

## Execution Command

When the edge test script is implemented, run it from the project root using:
```bash
npx playwright test tests/orders/edge-flow/order-edge.spec.js
```
