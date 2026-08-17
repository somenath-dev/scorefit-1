# ScoreFit Tenant Management Negative Flow E2E Test Plan

## 1. Objectives
Validate the tenant and branch system's error handling and constraints, ensuring:
- Duplicate slugs, invalid fields, and capacity limits block operations.
- Tier gates strictly enforce max branches and feature availability.
- Unauthorized personnel cannot manage branches or tenant configurations.

---

## 2. Scope
This test plan covers E2E UI automation on the tenant management constraints (`/create-business`, `/branches`, `/tenant-settings`). It focuses strictly on negative flows and boundaries.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-NEG-TENANT-01** | Duplicate Business ID | Attempt to create a workspace on `/create-business` using an already-registered business ID slug. | Form displays an availability error; transaction blocked. |
| **TC-NEG-TENANT-02** | Invalid Business ID Format | Manually edit the business ID to include invalid characters (e.g. `@`, uppercase). | Client-side validation prevents submission (`^[a-z0-9-]+$`). |
| **TC-NEG-TENANT-03** | Branch Tier Limit Reached | On `free` plan, attempt to create a second branch (limit is 1). | Create button is blocked or action triggers an upgrade required message; Rules reject if bypassed. |
| **TC-NEG-TENANT-04** | Unauthorized Branch Creation | Staff member without `branches:create` permissions attempts to add a branch. | UI hides creation controls; direct API calls return `403 Forbidden`. |
| **TC-NEG-TENANT-05** | Unauthorized Tenant Update | Staff without `tenants:write` attempts to submit changes on `/tenant-settings`. | Action denied by Firestore rules. |
| **TC-NEG-TENANT-06** | Invalid GSTIN when Tax Enabled | Enable tax invoicing and input a malformed GSTIN (not 15 chars). | Zod validation blocks form submission. |

---

## 4. Test Configuration & Environment
- **Target URLs**: `/create-business`, `/branches`, `/tenant-settings`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/tenentmanagement/negative-flow/tenantmanagement-negative-config.js` (To be created)
- **Credential Role**: New User / Staff / Administrator

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/tenentmanagement/negative-flow/tenantmanagement-negative.spec.js
```
