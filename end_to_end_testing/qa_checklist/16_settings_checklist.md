# 16 — Settings Manual & Automation QA Checklist

This checklist translates the ScoreFit Settings business specification (`docs/business-specification/16-settings.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify workspace config changes, profile edits, and tax settings.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-SET-POS-01` | Edit Gym Identity | Staff has `tenants:update`. | 1. Go to `/tenant-settings`.<br>2. Change Gym Name.<br>3. Save. | Tenant doc is updated. New name reflects globally across the UI. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SET-POS-02` | Tax Config | Staff has `tenants:update`. | 1. Go to `/tenant-settings`.<br>2. Check "Enable Tax Invoicing".<br>3. Enter valid GSTIN (e.g., 29ABCDE1234F1Z5).<br>4. Save. | Config saved successfully. Future invoices will calculate tax. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SET-POS-03` | Add Branch | Staff has `branches:update`. Not at `maxBranches` limit. | 1. Go to `/branches`.<br>2. Add Branch.<br>3. Submit. | New branch created. Available in branch switchers. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SET-POS-04` | Edit User Profile | User is authenticated. | 1. Go to `/settings`.<br>2. Change Name and Phone.<br>3. Save. | `users/{uid}` updated. Header reflects new name. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify authorization blocks and GSTIN validation.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-SET-NEG-01` | Invalid GSTIN | Tax Invoicing is Enabled. | 1. Enter invalid GSTIN (e.g., `123`).<br>2. Attempt to save. | Form validation blocks submission. Error displayed for format mismatch. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SET-NEG-02` | Change Restricted Profile Field | User is authenticated. | 1. Inspect element to un-disable Email field.<br>2. Attempt to save API patch with new email. | Firestore rule blocks write (`permission-denied`). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SET-NEG-03` | Delete Account (Owner) | User is part of a workspace (`activeTenantId` exists). | 1. Go to `/settings`.<br>2. Click Delete Account.<br>3. Confirm. | Cloud function aborts, throwing error that user cannot be deleted while part of a workspace. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify dummy route limits.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-SET-EDGE-01` | Dummy Settings Routes | User logged in. | 1. Navigate to `/settings/workspace` or `/settings/tax`. | Route is non-existent/dummy. Shows 404 or redirects to main settings. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Settings

When writing the `16_settings.spec.js` file, strictly adhere to these module-specific rules:

1. **GSTIN Validation (Neg-01, Pos-02):**
   - Ensure you test the precise regex failure states for GSTIN when tax invoicing is checked, proving the UI blocks bad input before attempting a server write.
2. **Branch Limits:**
   - Similar to staff seat limits, if you wish to test branch limits, mock the `workspacePlan` via Admin SDK to the Free tier, then attempt to create a second branch. Assert that it fails.
3. **Data Teardown Warning:**
   - Do NOT automate `TC-SET-NEG-03` in the main test suite unless running against a completely disposable throwaway account, as testing account deletion endpoints can permanently ruin the test context.
