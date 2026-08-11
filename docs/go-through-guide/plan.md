# ScoreFit Focused E2E Testing Plan

This document details the plan for building a focused, high-value end-to-end (E2E) test suite targeting the core business workflows of ScoreFit.

---

## 1. Scope of Testing
As aligned, the suite will bypass advanced integrations, reporting, and database seeding APIs, focusing strictly on user-driven flows in the testing environment:
*   **Target Environment**: `https://scorefit-dev.web.app/`
*   **Authentication**: Standard email/password authentication using the designated developer/test user credentials (`som.live2023@gmail.com`).
*   **Data Strategy**: Use randomized suffix generation (e.g., timestamps) for names, phones, and plan titles to prevent collisions in the shared Firestore development database.

---

## 2. Core Functional Test Scenarios

### A. Authentication & Setup
1.  **Auth Setup (`tests/setup/auth.setup.js`)**: Logs in once using the test account and stores the browser context (`storageState.json`) to share authentication state across all functional test specs.
2.  **Auth Verification (`tests/core/auth.spec.js`)**:
    *   Verify redirect behavior (unauthenticated users to login, authenticated users to dashboard).
    *   Verify validation checks (incorrect password displays error toast/text).

### B. Member Directory & Status (`tests/members/member.spec.js`)
1.  **Member Creation**: Verify that a member can be created with valid inputs, handling the post-creation "Start a sale" modal dismissal, and verifying they appear in the directory search results.
2.  **Member Pause**: Select an active member, trigger a membership freeze/pause, and verify that the entitlement state reflects the pause.

### C. Plan & Service Configuration (`tests/plans/plan.spec.js`)
1.  **Membership Plan Creation**: Create a recurring/fixed membership plan (defining price, duration, and billing frequency) and assert its appearance in the catalog.
2.  **Session Plan Creation**: Create a session-based training plan (PT package defining session credits) and verify its configuration.

### D. Sales, Checkouts, & Operations (`tests/sales/sales.spec.js`)
1.  **Selling / POS Checkout**: Select a member, add a membership plan and a session plan to the checkout cart, select a payment method, and complete the order.
2.  **Discounts**: Apply a percentage/flat discount to items in the checkout cart and verify correct calculation of totals and sub-totals before completing checkout.
3.  **Cancellation & Refund**: Locate a completed order/invoice, trigger a cancellation/refund, and assert that the transaction status updates.

---

## 3. Folder Structure
To organize these focused specs, the workspace is structured as follows:

```text
tests/
├── setup/
│   └── auth.setup.js          # Shared login state setup
├── core/
│   └── auth.spec.js           # Authentication verification tests
├── members/
│   └── member.spec.js         # Member CRUD and pause/freeze scenarios
├── plans/
│   └── plan.spec.js           # Membership plans and session plans setup
└── sales/
    └── sales.spec.js          # Sales checkout, discounts, refunds, and cancellations
```
