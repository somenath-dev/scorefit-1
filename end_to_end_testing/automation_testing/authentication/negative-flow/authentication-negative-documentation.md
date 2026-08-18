# Authentication Negative Flow Test Documentation

This test suite covers all error-handling, validation, and unauthorized access scenarios defined in the ScoreFit QA Checklist (`01_authentication_checklist.md`) and Business Specification (`01-authentication.md`).

## Test Cases Summary

| Test Case ID | Title | Route | Description | Automated in Spec |
| :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-NEG-01` | Invalid Credentials | `/signin` | Entering wrong password displays `Invalid email or password.`. | `authentication-negative.spec.js` |
| `TC-AUTH-NEG-02` | Sign-Up Email Conflict | `/signup` | Attempting to sign up with an existing email is blocked. | `authentication-negative.spec.js` |
| `TC-AUTH-NEG-03` | Accept Expired/Invalid Invite | `/accept-invite` | Invalid or expired invite tokens return `INVALID_INVITE`. | `authentication-negative.spec.js` |
| `TC-AUTH-NEG-04` | Disabled User Account | `/signin` | Inactive/disabled user logins are rejected. | `authentication-negative.spec.js` |
| `TC-AUTH-NEG-05` | Route Guarding (No Session) | `/members`, `/attendance` | Unauthenticated direct navigations are intercepted by `AuthGuard` and redirected to `/signin`. | `authentication-negative.spec.js` |

## Execution Commands

Run on Chromium:
```bash
npx playwright test end_to_end_testing/automation_testing/authentication/negative-flow --project=chromium
```

Run in UI Mode:
```bash
npx playwright test end_to_end_testing/automation_testing/authentication/negative-flow --ui
```
