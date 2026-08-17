# ScoreFit Authentication Positive Flow E2E Test Plan

## 1. Objectives
Validate the primary user workflows for the ScoreFit Authentication module, ensuring:
- Users can successfully sign in, sign up, and sign out.
- Staff members can accept invites and join a workspace.
- Proper sessions are established with correct permissions and routing.

---

## 2. Scope
This test plan covers E2E UI automation on the authentication flows (`/signin`, `/signup`, `/accept-invite`). It focuses strictly on the happy path execution.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-POS-AUTH-01** | Valid Sign-In | User submits valid email and password on `/signin`. | Session is established; user is routed to CRM shell (`/`) or `callbackUrl`. |
| **TC-POS-AUTH-02** | Valid Sign-Up | User creates an account on `/signup` with valid email, password, and accepts terms. | Firebase account is created; user is routed to `/pricing` to start onboarding (tenant creation). |
| **TC-POS-AUTH-03** | Accept Staff Invite | User redeems a valid staff invite on `/accept-invite?inviteId&invite&email` with a new password. | Auth account created, linked to staff profile; user is signed in and routed to `/`. |
| **TC-POS-AUTH-04** | Password Reset Request | User submits valid email in the Forgot Password form on `/signin`. | Reset email is dispatched via Firebase. |
| **TC-POS-AUTH-05** | User Sign-Out | Authenticated user clicks Sign Out. | Session is cleared; user is navigated back to `/signin`. |

---

## 4. Test Configuration & Environment
- **Target URLs**: `/signin`, `/signup`, `/accept-invite`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/Authentication/positive-flow/authentication-positive-config.js` (To be created)
- **Credential Role**: New User / Staff / Administrator

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/Authentication/positive-flow/authentication-positive.spec.js
```
