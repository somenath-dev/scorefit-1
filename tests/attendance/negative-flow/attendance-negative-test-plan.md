# ScoreFit Attendance Negative Flow E2E Test Plan

## 1. Objectives
Validate all standard negative and validation interactions on the Attendance and Member Session Redemption flows of the ScoreFit application, ensuring:
- Manual check-in actions are strictly restricted under RBAC permissions.
- Incomplete payloads trigger validation errors before registration.
- Biometric punches ignore unmapped terminal inputs.
- Deep-linked QR scans gracefully handle missing metadata or wrong tenancy.
- Session redemptions fail validation transactions for expired, upcoming, completed, or inactive member sessions.

---

## 2. Scope
This test plan covers E2E UI and functional automation assertions for validation rules, security checks, and failure conditions across the `/attendance`, `/tracking`, `/member-sessions`, and related background listeners or functions.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-NEG-ATT-01** | Manual Punch without Write Permission | Try to trigger a manual check-in with an account lacking the `attendance:write` permission. | Operation blocked by UI restriction or Firestore security rules. |
| **TC-NEG-ATT-02** | Manual Punch with Missing Required Fields | Leave fields empty or input invalid actor payloads in manual punch. | Form fields show validation errors and prevent submission. |
| **TC-NEG-ATT-03** | Biometric Punch with Unmapped Device PIN | Post ZKTeco biometric punch payload with a PIN not mapped to any active member/staff. | Punch record creation is bypassed. |
| **TC-NEG-ATT-04** | QR Scan with Invalid Tenant or Branch ID | Trigger the deep-link verification function with non-existent tenant/branch identifiers. | Function returns `TENANT_INVALID` or `BRANCH_INVALID`. |
| **TC-NEG-ATT-05** | QR Scan for Lead without Phone Number | Trigger verification for registration but omit the phone number. | Function returns status `PHONE_REQUIRED`. |
| **TC-NEG-ATT-06** | Redeem Expired Member Session | Attempt to redeem a session pack whose end date is in the past. | UI blocks action or transaction fails with session-expired check. |
| **TC-NEG-ATT-07** | Redeem Upcoming Member Session | Attempt to redeem a session pack whose start date is in the future. | UI blocks action or transaction fails with session-upcoming check. |
| **TC-NEG-ATT-08** | Redeem Completed Member Session | Attempt to redeem a session when all pack sessions are already consumed. | UI blocks action or transaction fails with no sessions remaining check. |
| **TC-NEG-ATT-09** | Redeem Member Session for Inactive Member | Attempt to redeem a session when member's base status is inactive. | Operation is blocked by active member check rules. |

---

## 4. Test Configuration & Environment
- **Automation Framework**: Playwright JS
- **Config file**: [attendance-config.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/attendance/positive-flow/attendance-config.js) (shared across flows where applicable)
- **Credential Roles**: Staff (Without Write Permission), Admin (Authorized)

---

## 5. Execution Instructions
Run the attendance page negative tests from the project root using:
```bash
npx playwright test tests/attendance/negativeFlow/attendance-negative.spec.js
```
