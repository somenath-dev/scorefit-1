# 13 — Staff & Roles Manual & Automation QA Checklist

This checklist translates the ScoreFit Staff & Roles business specification (`docs/business-specification/13-staff-and-roles.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify staff creation, invite dispatch, and role assignments.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-STAFF-POS-01` | Create Staff with Invite | Tenant active. Admin logged in. | 1. Go to `/staff`.<br>2. Add Staff.<br>3. Provide email and check "Send Invite".<br>4. Submit. | Staff doc created. `invites/` doc created. `inviteStatus` is `invited`. Email dispatched. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-STAFF-POS-02` | Edit Role Features | SuperAdmin logged in. | 1. Go to `/roles`.<br>2. Edit custom role.<br>3. Change a feature level (e.g., `members` to `full`).<br>4. Save. | Role `features` updated. Triggers claim recompute for assigned staff. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-STAFF-POS-03` | Feature Overrides | Admin logged in. target Staff exists. | 1. Go to `/staff`.<br>2. Edit Overrides for Staff.<br>3. Grant `orders: full`.<br>4. Save. | Staff `featureOverrides` delta saved. Triggers claim recompute for that user. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify tier seat limits and self-escalation blocks.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-STAFF-NEG-01` | Exceed Max Staff Limit | Tenant is on Free tier (`maxStaff: 1`). 1 Staff already exists. | 1. Go to `/staff`.<br>2. Attempt to add new Staff. | UI blocks creation. API returns `permission-denied` (Firestore rule block). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-STAFF-NEG-02` | Self Escalation Block | Staff logged in (not SuperAdmin). | 1. Attempt to API PATCH own `featureOverrides` to `full`. | Firestore rule denies write (`permission-denied`). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-STAFF-NEG-03` | Unauthorized Role Edit | Standard Admin logged in. | 1. Go to `/roles`. | `SuperAdminGuard` redirects. API rules deny write. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify claim recomputation behavior and cosmetic toggles.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-STAFF-EDGE-01` | Inactive Toggle | Staff exists, `uid` linked. | 1. Toggle Staff to `inactive` in UI. | Staff doc `active` changes. Firestore triggers DO NOT recompute claims (access remains until token revokes/overrides removed). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-STAFF-EDGE-02` | Unlinked Staff Override | Staff exists, `uid` is null. | 1. Edit Overrides. | Override saves successfully. No claim fan-out occurs (no user to update). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Staff & Roles

When writing the `13_staff_and_roles.spec.js` file, strictly adhere to these module-specific rules:

1. **Role Fan-out (Pos-02):**
   - This requires deep API verification. Create a custom role, assign it to a test user, and verify the `pMask` claim on their Auth token. Edit the role's features, wait for `onRoleUpdated` to process, and re-fetch the token to assert the `pMask` changed.
2. **Limit Testing (Neg-01):**
   - Mock the `maxStaff` limit on the tenant using Admin SDK before the test. Validate that both the UI Add button is disabled and that an API POST directly to Firestore is correctly rejected.
3. **Escalation Blocks (Neg-02):**
   - You must execute this as a non-SuperAdmin user context to properly trigger the rule evaluation.
