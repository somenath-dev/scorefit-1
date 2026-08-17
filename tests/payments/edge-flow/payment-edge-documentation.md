# ScoreFit PaymentPage Edge Flow E2E Documentation

This documentation covers the edge cases, boundary conditions, and stress tests for the Payments ledger page (`https://scorefit-dev.web.app/payments`).

## Overview
These scenarios verify the robustness of the Payments page UI and underlying APIs when subjected to extreme inputs, rapid user interactions, or edge-case state changes.

---

## Automated Test Scenarios

### 1. TC-EDGE-PAYMENT-01: Extremely Long Search String
- **Objective**: Verify that the search input handles very long strings without breaking the UI layout or causing application crashes.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**: 
  - Access the `/payments` page.
  - Enter a string of 255+ characters into the search field.
- **Expected Client-Side Behavior**: The input field accepts the text or truncates it gracefully. The UI layout remains intact. The system safely returns an empty state.

### 2. TC-EDGE-PAYMENT-02: Rapidly Toggling Payment Method Tabs
- **Objective**: Ensure that the data grid correctly handles race conditions when filter tabs are switched rapidly.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Rapidly click between the **Cash**, **UPI**, and **Others** tabs.
- **Expected Client-Side Behavior**: The table updates accurately to reflect the *last clicked* tab without displaying merged data or crashing due to overlapping network requests.

### 3. TC-EDGE-PAYMENT-03: Search Query with Only Whitespace
- **Objective**: Verify how the search functionality handles a query composed entirely of whitespace characters.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Enter multiple spaces into the search field and submit (or wait for debounce).
- **Expected Client-Side Behavior**: The application either ignores the whitespace search (acting as an empty search) or safely trims it, returning the unfiltered list of payments.

### 4. TC-EDGE-PAYMENT-04: Rapid Invoice Modal Open/Close
- **Objective**: Ensure the DOM and memory do not leak when the invoice preview modal is opened and closed rapidly.
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Locate a payment row.
  - Click "View invoice", immediately close it, and repeat 5 times.
- **Expected Client-Side Behavior**: The modal renders correctly each time and the background page remains fully responsive. No infinite loading states occur.

---

## Execution Command

When the edge test script is implemented, run it from the project root using:
```bash
npx playwright test tests/payments/edge-flow/payment-edge.spec.js
```
