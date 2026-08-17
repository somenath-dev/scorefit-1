# ScoreFit Attendance Page Negative Flow Documentation

This document outlines all possible end-to-end (E2E) negative flow scenarios, validation rules, security constraints, and error-handling mechanisms for the Attendance and Member Session Redemption modules.

These scenarios verify the stability, authorization enforcement, and transactional integrity of attendance logging, biometric inputs, QR code checks, and service session redemption.

---

## 📋 Negative & Validation Flow Scenarios

### 1. TC-NEG-ATT-01: Manual Punch without Write Permission
- **Objective**: Verify that a staff member without `attendance:write` permission is blocked from creating a manual punch.
- **Workflow / Steps**:
  1. Log in with a staff account that lacks the `attendance:write` permission.
  2. Navigate to the `/attendance` page.
  3. Attempt to trigger the manual punch modal or submit a manual punch payload.
- **Expected Client-Side Behavior**: The UI disables/hides the "Manual Punch" button, or displays a permission error when attempting the action.
- **Expected Server-Side Behavior**: Firestore rules block the write request, returning a permission-denied error.

### 2. TC-NEG-ATT-02: Manual Punch with Missing Required Fields (Schema Validation)
- **Objective**: Verify that submitting a manual punch form with missing required fields (like empty actor, invalid actorType) triggers client-side validation errors and blocks submission.
- **Workflow / Steps**:
  1. Access the `/attendance` page as an authorized staff member.
  2. Open the **Manual Punch** dialog.
  3. Leave the target person (member or staff) search autocomplete empty, or clear out required fields.
  4. Attempt to save the punch.
- **Expected Client-Side Behavior**: The form shows validation errors (e.g. `Actor is required`) and prevents submission.
- **Expected Server-Side Behavior**: The schema validation rejects any incomplete payload.

### 3. TC-NEG-ATT-03: Biometric Punch with Unmapped Device PIN
- **Objective**: Ensure that a biometric punch from a ZKTeco device is ignored if the PIN is not mapped to any active member or staff.
- **Workflow / Steps**:
  1. Simulate an HTTP POST request to `zktecoListener` containing a punch record with an unmapped device PIN.
  2. Query the attendance database for this punch record.
- **Expected Server-Side Behavior**: The listener processes the payload, detects that the PIN has no actor mapping, and skips creating a punch record.

### 4. TC-NEG-ATT-04: QR Scan with Invalid Tenant or Branch ID
- **Objective**: Verify that scanning a QR code with an invalid or non-existent tenant/branch ID returns an error and does not link or create leads.
- **Workflow / Steps**:
  1. Trigger the `verifyQrScan` function with an invalid `tenantId` or `branchId` parameter.
- **Expected Server-Side Behavior**: The function returns a response status of `TENANT_INVALID` or `BRANCH_INVALID`.

### 5. TC-NEG-ATT-05: QR Scan for Lead without Phone Number
- **Objective**: Verify that scanning a QR code for deep-linking requires a phone number to proceed with registration or link creation.
- **Workflow / Steps**:
  1. Trigger the `verifyQrScan` function for a new user/lead but omit the phone number.
- **Expected Server-Side Behavior**: The function returns a status of `PHONE_REQUIRED`.

### 6. TC-NEG-ATT-06: Redeem Expired Member Session
- **Objective**: Verify that the system blocks redemption of a member session plan if the current date is past the session's expiration date.
- **Workflow / Steps**:
  1. Access the `/member-sessions` page.
  2. Select a member session record that has `status: expired` (endDate < today).
  3. Attempt to redeem a session.
- **Expected Client-Side Behavior**: The UI disables the "Redeem Session" button or shows it as expired.
- **Expected Server-Side Behavior**: The redemption transaction validation fails and rejects the operation.

### 7. TC-NEG-ATT-07: Redeem Upcoming Member Session
- **Objective**: Verify that the system blocks redemption of a member session plan if the session is not yet active (start date in the future).
- **Workflow / Steps**:
  1. Select a member session record that has `status: upcoming` (startDate > today).
  2. Attempt to redeem a session.
- **Expected Client-Side Behavior**: The UI blocks the redemption action.
- **Expected Server-Side Behavior**: The redemption service transaction fails with a validation exception.

### 8. TC-NEG-ATT-08: Redeem Completed Member Session
- **Objective**: Verify that redeeming a session is blocked if all sessions in the pack have already been redeemed.
- **Workflow / Steps**:
  1. Select a member session record that has `redeemedSessions` equal to `totalSessions`.
  2. Attempt to redeem another session.
- **Expected Client-Side Behavior**: The UI disables the redemption button or displays a "Completed" status.
- **Expected Server-Side Behavior**: The transaction validation fails: no sessions remaining.

### 9. TC-NEG-ATT-09: Redeem Member Session for Inactive Member
- **Objective**: Verify that session redemption is blocked if the associated member's status is inactive.
- **Workflow / Steps**:
  1. Select a member session record.
  2. Set the member's status to inactive in the database.
  3. Attempt to redeem a session.
- **Expected Client-Side Behavior**: UI blocks the action.
- **Expected Server-Side Behavior**: `canRedeemMemberSession` returns false, and the transaction is aborted.

---

## ⚙️ Security & RBAC Constraints

Any attendance or session operation must respect the following security validation checks:
- **`attendance:write` Permission**: Attempting a manual punch or updating punch records using an account without `attendance:write` privileges results in a `403 Forbidden` response.
- **`member-sessions:*` / Redemption Permission**: Attempting to redeem a session without staff privileges or correct permissions results in a `403 Forbidden` response.
- **Cross-Tenant Isolation**: Attempting to post punches or redeem sessions belonging to a different tenant/workspace returns `403 Forbidden` or `404 Not Found`.

---

## 🛠️ References & Configuration

- Configuration Details: [attendance-config.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/attendance/positive-flow/attendance-config.js)
- Happy Path Scenario Reference: [attendance-positive-documentation.md](file:///c:/appspade%20technologies/scorefit-e2e/tests/attendance/positive-flow/attendance-positive-documentation.md)
