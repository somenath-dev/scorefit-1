# ScoreFit Staff Page Edge Flow E2E Test Plan

## 1. Objectives
Validate the resilience of the ScoreFit Staff Management interface against boundary conditions and edge-case scenarios, ensuring:
- Input fields safely handle excessively long strings or whitespace-only inputs.
- Rapid toggling of RBAC (Role-Based Access Control) permissions does not cause state corruption.
- Search grids are robust against emojis, special characters, and injection attempts.

---

## 2. Scope
This test plan covers E2E UI automation strictly on the staff management portal (`https://scorefit-dev.web.app/staff`). It focuses on edge inputs, boundary limits, and UI state stress testing.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-STAFF-01** | Extreme Profile Input Lengths | Input >255 chars in staff name/email fields. | Safely truncates, restricts, or rejects without UI crash. |
| **TC-EDGE-STAFF-02** | Rapid Role Toggling | Rapidly toggle multiple RBAC permissions before saving. | Final state is accurately saved without race conditions. |
| **TC-EDGE-STAFF-03** | Complex Character Search | Search staff using emojis and SQL/XSS payloads. | Handled safely, returns empty state without errors. |
| **TC-EDGE-STAFF-04** | Whitespace-Only Validation | Input pure spaces in required profile fields. | Form validation catches the empty state and blocks submission. |

---

## 4. Test Configuration & Environment
- **Target URL**: `https://scorefit-dev.web.app/staff`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/staff/edge-flow/staff-edge-config.js` (To be created)
- **Credential Role**: Administrator

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/staff/edge-flow/staff-edge.spec.js
```
