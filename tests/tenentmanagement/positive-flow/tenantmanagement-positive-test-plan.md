# ScoreFit Tenant Management Positive Flow E2E Test Plan

## 1. Objectives
Validate the primary user workflows for the ScoreFit Tenant Management module, ensuring:
- Workspaces (tenants) can be successfully created along with a default branch and owner claims.
- Branches and departments can be added and managed correctly.
- Basic tenant administration features operate smoothly for authorized users.

---

## 2. Scope
This test plan covers E2E UI automation on the tenant management flows (`/create-business`, `/branches`, `/departments`, `/tenant-settings`). It focuses strictly on the happy path execution.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-POS-TENANT-01** | Create Workspace (Owner Onboarding) | User completes the onboarding form on `/create-business` with a valid, unique business name and contact info. | Tenant is created with `Active` status on `free` plan; default `main` branch is created; owner gets `admin` claims and is routed to `/`. |
| **TC-POS-TENANT-02** | Business-ID Availability Check | User types a business name during onboarding, auto-slugging the ID. User clicks away (blur). | API confirms the ID is available and displays a green indicator. |
| **TC-POS-TENANT-03** | Create Branch | Admin navigates to `/branches` and adds a new branch with valid address details. | Branch is created successfully under the tenant and appears in the branches list. |
| **TC-POS-TENANT-04** | Create Department | Admin navigates to `/departments` and creates a new active department. | Department is created successfully under the active branch. |
| **TC-POS-TENANT-05** | Update Tenant Settings | Owner edits contact details and brand settings on `/tenant-settings`. | Settings update successfully and changes persist on refresh. |

---

## 4. Test Configuration & Environment
- **Target URLs**: `/create-business`, `/branches`, `/departments`, `/tenant-settings`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/tenentmanagement/positive-flow/tenantmanagement-positive-config.js` (To be created)
- **Credential Role**: New User (Onboarding) / Administrator

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/tenentmanagement/positive-flow/tenantmanagement-positive.spec.js
```
