# ScoreFit Authentication Edge Flow E2E Test Plan

## 1. Objectives
Validate the authentication system's resilience under edge conditions, complex state transitions, and background sync logic, ensuring:
- Live permission updates sync silently without forcing manual re-login.
- Multi-tenant edge cases handle missing workspaces smoothly.
- Account deletion handles dependencies safely.

---

## 2. Scope
This test plan covers E2E UI automation on the authentication service edge cases. It focuses on live permission synchronization, rate limits, and partial-session states (e.g. pending workspace).

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-AUTH-01** | Live Permission Sync | Admin changes role features for an active user; user navigates within the app. | User's token refreshes silently; new permissions take effect immediately without re-authentication. |
| **TC-EDGE-AUTH-02** | Stale Token (Role Mismatch) | Token role differs from Database role; simulate stale claim state. | App detects mismatch and forces re-authentication (hard error: "Role mismatch. Please sign in again."). |
| **TC-EDGE-AUTH-03** | Provisioning-Pending Redirection | Sign in with an authenticated Firebase account that has no tenant assigned. | User is seamlessly redirected to `/pricing` (no workspace access). |
| **TC-EDGE-AUTH-04** | Invite Rate Limiting | Trigger `verifyInvite` multiple times (e.g. > 6 attempts in 60s). | After limit is exceeded, system blocks further attempts for 5 minutes. |
| **TC-EDGE-AUTH-05** | Account Deletion with Active Tenant | Attempt self-service account deletion while being part of a workspace. | Deletion is blocked; UI prompts user to off-board from the workspace first. |

---

## 4. Test Configuration & Environment
- **Target URLs**: `/`, `/pricing`, `/settings`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/Authentication/edge-flow/authentication-edge-config.js` (To be created)
- **Credential Role**: Active User / Admin

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/Authentication/edge-flow/authentication-edge.spec.js
```
