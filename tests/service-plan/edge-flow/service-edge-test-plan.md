# ScoreFit Service Page Edge to Edge Flow Test Plan

## 1. Objectives
Validate the complete lifecycle of Service/Session Plans in the ScoreFit application from creation to consumption, ensuring:
- **Immutability:** Catalog price updates do not retroactively modify purchased entitlements.
- **Workflow Integrity:** Default trainers and session constraints (e.g., 10-session limits) correctly pass from the catalog configuration down to the member profile upon purchase.
- **State Validation:** Inactive plans correctly disappear from the Point of Sale interface.

---

## 2. Scope
This test plan covers E2E UI automation traversing multiple core modules:
- `/session-plans` (Catalog Creation & Updating)
- `/members` (Member Creation & Verification)
- POS Checkout Side Sheet (Purchasing)

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-E2E-SERVICE-01** | Service Plan Complete Lifecycle & Immutability | Create a plan, purchase it, verify the snapshot, update the catalog price, and re-verify the member's snapshot. | The member's entitlement price is unaffected by subsequent catalog updates. |
| **TC-E2E-SERVICE-02** | Default Trainer Assignment E2E | Create a plan with a Default Trainer and purchase it for a member. | The member's subscription automatically inherits the designated Default Trainer. |
| **TC-E2E-SERVICE-03** | Inactive Service Plan POS Restriction | Toggle a service plan to "Inactive" and attempt to sell it in POS. | The inactive plan is hidden/omitted from the POS interface. |
| **TC-E2E-SERVICE-04** | Session-Count-Based Entitlement Consumption | Create a 10-session plan and purchase it for a member. | The member profile displays a strict 10-session remaining count. |

---

## 4. Test Configuration & Environment
- **Automation Framework**: Playwright JS
- **Config file**: `tests/service-plan/edge-flow/service-edge-config.js`
- **Credential Role**: Administrator

---

## 5. Execution Instructions
Run from the root directory:
```bash
npx playwright test tests/service-plan/edge-flow/service-edge.spec.js
```
