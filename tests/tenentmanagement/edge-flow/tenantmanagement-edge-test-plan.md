# ScoreFit Tenant Management Edge Flow E2E Test Plan

## 1. Objectives
Validate the tenant system's resilience under edge conditions, complex state transitions, and asynchronous operations, ensuring:
- Workspace plan changes propagate claim updates to all tenant users.
- Auto-slug logic behaves correctly during manual overrides.
- Phone composition handles international edges gracefully.

---

## 2. Scope
This test plan covers E2E UI automation on the tenant management edge cases. It focuses on live tier synchronization and UI form edge cases.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-TENANT-01** | Plan Change Claim Recompute | Super-admin changes a tenant's `workspacePlan` from `free` to `basic`. | `onTenantUpdated` triggers; active client listeners pick up the new plan, refreshing tier claims seamlessly. |
| **TC-EDGE-TENANT-02** | Auto-Slug Manual Override | User types a business name, then manually edits the generated slug, then edits the name again. | Manual edits disable auto-slugging; the manually edited ID persists and normalizes to lowercase alphanumeric + dashes. |
| **TC-EDGE-TENANT-03** | Phone Composition Edge | User selects different international dial codes and enters valid local digits on onboarding. | Phone number validates and submits as correct international format string (e.g. `+91 9876543210`). |
| **TC-EDGE-TENANT-04** | No Plan Grace State | Simulate a tenant where `workspacePlan` is undefined (legacy/error state). | `useWorkspaceGate.gateActive` defaults to false, keeping all modules visible (grace period behavior). |

---

## 4. Test Configuration & Environment
- **Target URLs**: `/create-business`, Super-Admin Tenants Page
- **Automation Framework**: Playwright JS
- **Config file**: `tests/tenentmanagement/edge-flow/tenantmanagement-edge-config.js` (To be created)
- **Credential Role**: New User / Super-Admin

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/tenentmanagement/edge-flow/tenantmanagement-edge.spec.js
```
