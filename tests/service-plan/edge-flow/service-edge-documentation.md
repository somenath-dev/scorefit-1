# ScoreFit Live Service Page Edge to Edge Flow Documentation

This document outlines the design and test cases for the Edge-to-Edge (E2E) flows corresponding to the Playwright automation test suite for **Service/Session Plans**.

---

## 📋 Scenario Overview

The Edge-to-Edge flow validates the complete lifecycle of a service plan: from creation in the catalog to purchase at the POS, validation of active entitlement/subscription on the member profile, and verifying that subsequent updates to the catalog plan do not retroactively alter already purchased member entitlements.

---

## ⚡ Service Lifecycle Edge-to-Edge Scenarios

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-E2E-SERVICE-01** | Service Plan Complete Lifecycle & Immutability | 1. **Login & Catalog Setup**: Navigate to `/session-plans` and create a new Service Plan `E2E-PT-Plan` (Validity: 30 days, Price: ₹1,500). <br> 2. **Member Setup**: Navigate to `/members` and create a new temporary test member. <br> 3. **POS Checkout**: Open POS, add the newly created `E2E-PT-Plan` to the cart, and complete checkout. <br> 4. **Entitlement Verification**: Navigate to the member's profile and verify that an active service subscription is created with the exact snapshot details (₹1,500 price, 30 days validity). <br> 5. **Catalog Update Immutability**: Return to `/session-plans`, update the price of `E2E-PT-Plan` to ₹2,000. <br> 6. **Entitlement Isolation Check**: Re-visit the member's profile and verify that their active subscription still retains the original snapshot price of ₹1,500. | The service plan is created, purchased, assigned as an entitlement, and retains its historical snapshot state independently of future catalog price changes. | **Critical** |
| **TC-E2E-SERVICE-02** | Default Trainer Assignment E2E | 1. Navigate to `/session-plans` and create a new Service Plan with a designated Default Trainer (e.g. `Staff Trainer`). <br> 2. Navigate to `/members` and create a new member. <br> 3. Open POS, add the newly created service plan to the cart, and complete checkout. <br> 4. Go to the member's profile and verify that the assigned subscription correctly links the pre-selected `Staff Trainer` as the default trainer. | The default trainer configured in the catalog service plan is automatically assigned to the member subscription during POS fulfillment. | **High** |
| **TC-E2E-SERVICE-03** | Inactive Service Plan POS Restriction | 1. Navigate to `/session-plans` and create a new Service Plan, then toggle its status to **Inactive**. <br> 2. Navigate to `/members`, select a member, and click "Open POS". <br> 3. Under the Services tab, search for the newly created inactive plan. | The inactive service plan is excluded/hidden from the POS options, preventing unauthorized sales. | **High** |
| **TC-E2E-SERVICE-04** | Session-Count-Based Entitlement Consumption | 1. Navigate to `/session-plans` and create a Service Plan with "Include sessions" enabled and count set to 10. <br> 2. Navigate to `/members` and create a new member. <br> 3. Open POS and purchase the 10-session plan for the member. <br> 4. Navigate to the member's profile and verify that the subscription displays exactly 10 sessions remaining. | The subscription reflects the session count restriction instead of a validity-only package. | **High** |

---

## Execution Command

When the E2E test scripts are implemented, they can be run using:

```bash
npx playwright test MyWork/ServicePage/EdgeToEdgeFlow/Service_edge_to_edge.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/ServicePage/EdgeToEdgeFlow/Service_edge_to_edge.spec.js --ui
```
