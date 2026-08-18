# Authentication Positive Flow Test Documentation

This test suite covers all happy-path authentication scenarios defined in the ScoreFit QA Checklist (`01_authentication_checklist.md`) and Business Specification (`01-authentication.md`).

## Test Cases Summary

| Test Case ID | Title | Route | Description | Automated in Spec |
| :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-POS-01` | Valid Email/Password Sign-In | `/signin` | Valid user logs into an active workspace and lands on the CRM shell. | `authentication-positive.spec.js` |
| `TC-AUTH-POS-02` | New User Sign-Up (No Tenant) | `/signup` | Fresh registration without a tenant is created and routed to `/pricing`. | `authentication-positive.spec.js` |
| `TC-AUTH-POS-03` | Accept Staff Invite | `/accept-invite` | Invited user enters credentials to redeem invite and join workspace. | `authentication-positive.spec.js` |
| `TC-AUTH-POS-04` | Send Password Reset Email | `/signin` | Dispatches a password recovery email via Firebase Auth. | `authentication-positive.spec.js` |
| `TC-AUTH-POS-05` | Google Sign-In | `/signin` | Verifies federated Google authentication trigger. | `authentication-positive.spec.js` |
| `TC-AUTH-POS-06` | User Sign-Out | `/` | Clears active session and returns user safely to `/signin`. | `authentication-positive.spec.js` |

## Execution Commands

Run on Chromium:
```bash
npx playwright test end_to_end_testing/automation_testing/authentication/positive-flow --project=chromium
```

Run in UI Mode:
```bash
npx playwright test end_to_end_testing/automation_testing/authentication/positive-flow --ui
```
