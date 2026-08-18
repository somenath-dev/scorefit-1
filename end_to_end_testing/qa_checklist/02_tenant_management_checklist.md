# 02 — Tenant Management Manual & Automation QA Checklist

This checklist translates the ScoreFit Tenant Management business specification (`docs/business-specification/02-tenant-management.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify workspace, branch, and department creation and configuration under standard operational paths.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-TENANT-POS-01` | Create Workspace (Onboarding) | Firebase user exists with no tenant. | 1. Navigate to `/create-business`<br>2. Fill unique business name, contact person, email, and phone<br>3. Submit | Tenant created on `free` plan. Owner is assigned `admin` role and routed to `/`. Default `main` branch is created. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-POS-02` | Business ID Availability Check | On `/create-business` page. | 1. Type a unique business name.<br>2. Click outside the input (blur event). | UI displays a green availability indicator confirming the auto-slugged ID is available. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-POS-03` | Add New Branch | User is Owner/Staff with `branches:create` and count < `maxBranches`. | 1. Go to `/branches`<br>2. Click Add Branch<br>3. Fill name and address<br>4. Submit | Branch is created successfully and appears in the list. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-POS-04` | Add New Department | User has `departments:write` permission. | 1. Go to `/departments`<br>2. Click Add Department<br>3. Fill details and set Active<br>4. Submit | Department created successfully under the active branch. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-POS-05` | Update Tenant Settings | User has `tenants:write` permission. | 1. Go to `/tenant-settings`<br>2. Update address or phone number<br>3. Save | Settings update successfully and persist after a page refresh. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify limits, invalid inputs, and duplicate rejections.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-TENANT-NEG-01` | Duplicate Business ID | Business ID already exists globally. | 1. On `/create-business`, enter an existing business name/ID.<br>2. Submit | Form rejected with `already-exists` error message. Tenant is not created. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-NEG-02` | Branch Creation Limit Reached | Tenant is on a tier where branch count >= `maxBranches`. | 1. Go to `/branches`<br>2. Attempt to create a new branch. | UI blocks creation and prompts for plan upgrade. API rejects with permission error. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-NEG-03` | Invalid GSTIN when enabling Tax | Tax invoicing disabled. | 1. Go to `/tenant-settings`<br>2. Check "Enable Tax Invoicing"<br>3. Enter invalid GSTIN (e.g., 5 chars) | Zod validation prevents save. Error highlights the GSTIN field. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-NEG-04` | Unauthorized Tenant Edit | Staff lacks `tenants:write`. | 1. Attempt to API POST/PATCH to `/tenant-settings`. | Firestore rules return permission-denied. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify complex behaviors like plan changes and live claim synchronization.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-TENANT-EDGE-01` | Plan Upgrade Sync | Tenant is on `free`. Owner is logged in. | 1. Super Admin upgrades tenant to `business` tier via backend.<br>2. Owner navigates the CRM. | `onTenantUpdated` triggers claim recompute. Owner seamlessly gains access to previously locked modules (without logging out). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-EDGE-02` | No Plan Set (Pre-plan Grace) | `workspacePlan` field is undefined. | 1. User navigates modules. | `useWorkspaceGate` is inactive. All modules are visible without tier blocking. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TENANT-EDGE-03` | Auto-Slug Override | On `/create-business` page. | 1. Type "My Gym"<br>2. Manually edit ID field to "custom-gym-123"<br>3. Change name to "New Gym" | Auto-slug stops overriding the ID once manually edited. ID remains "custom-gym-123". | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Tenant Management

When writing the `02_tenant_management.spec.js` file, strictly adhere to these module-specific rules:

1. **Page Object Models:** 
   - Create `TenantOnboardingPage.js`, `BranchesPage.js`, `DepartmentsPage.js`, and `TenantSettingsPage.js`.
2. **Transaction Independence:** 
   - `TC-TENANT-POS-01` (Create Workspace) is highly destructive to shared state. Mock the user auth state specifically for this test, or use a dedicated Firebase Auth user that is created and destroyed `afterAll`.
3. **Validating Tier Limits (Neg-02):**
   - Do NOT manually click through the UI to create 50 branches to hit the limit. Use a backend API setup script to provision a tenant that is *already* at its branch limit, then test that the UI correctly blocks the very next creation attempt.
4. **Mocking External Admin Changes (Edge-01):**
   - Use the Firebase Admin SDK within the Playwright `test.step` to modify the `workspacePlan` in Firestore directly. Await 2 seconds for the Cloud Function trigger to process, then assert that the locked UI elements become unlocked.
