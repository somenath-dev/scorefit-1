# Authentication Edge Flow Test Documentation

This test suite covers complex boundary scenarios, state synchronizations, rate limiting, and account deletion rules defined in the ScoreFit QA Checklist (`01_authentication_checklist.md`) and Business Specification (`01-authentication.md`).

## Test Cases Summary

| Test Case ID | Title | Route | Description | Automated in Spec |
| :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-EDGE-01` | Live Permission Sync | `/`, `/settings` | Verifies silent background token refresh without forcing full session re-login. | `authentication-edge.spec.js` |
| `TC-AUTH-EDGE-02` | Invite Rate Limiting | `/accept-invite` | Triggers rapid verification attempts to verify BR-13 rate limiting and cooldown. | `authentication-edge.spec.js` |
| `TC-AUTH-EDGE-03` | Self-Service Deletion (No Tenant) | `/settings` | Workspace-less user account self-deletion. | `authentication-edge.spec.js` |
| `TC-AUTH-EDGE-04` | Prevent Deletion (Tenant Active) | `/settings` | Verifies account deletion is blocked if user has active tenant memberships (BR-14). | `authentication-edge.spec.js` |

## Execution Commands

Run on Chromium:
```bash
npx playwright test end_to_end_testing/automation_testing/authentication/edge-flow --project=chromium
```

Run in UI Mode:
```bash
npx playwright test end_to_end_testing/automation_testing/authentication/edge-flow --ui
```
