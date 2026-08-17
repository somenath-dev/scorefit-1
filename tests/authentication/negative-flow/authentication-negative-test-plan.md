# ScoreFit Authentication Negative Flow E2E Test Plan

## 1. Objectives
Validate the authentication system's error handling and access denial mechanisms, ensuring:
- Invalid credentials and malformed inputs are rejected with clear errors.
- Disabled accounts or misconfigured roles are blocked from accessing the CRM shell.
- Expired or invalid invites are safely rejected.

---

## 2. Scope
This test plan covers E2E UI automation on the authentication flows (`/signin`, `/signup`, `/accept-invite`). It focuses strictly on negative flows and boundary constraints.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-NEG-AUTH-01** | Invalid Credentials | Attempt sign-in with incorrect password. | Access denied; UI displays "Invalid email or password." |
| **TC-NEG-AUTH-02** | Weak Password on Sign-Up | Attempt sign-up with password < 6 characters. | Validation error: "Password must be at least 6 characters." |
| **TC-NEG-AUTH-03** | Sign-Up with Existing Email | Attempt sign-up using an email already registered. | Access denied; UI displays "An account with this email already exists." |
| **TC-NEG-AUTH-04** | Sign-In with Disabled Account | Attempt sign-in as a user whose account is set to `Inactive` or disabled. | Session denied; UI displays "User account disabled" and offers a Sign-out button. |
| **TC-NEG-AUTH-05** | Sign-In with Disabled Tenant | Attempt sign-in as an active user but their workspace (tenant) is suspended/disabled. | Session denied; UI displays "Tenant account disabled". |
| **TC-NEG-AUTH-06** | Invalid Invite Redemption | Attempt to accept an invite with an expired token or invalid status. | Access denied; generic client message is shown; server returns `permission-denied` `INVALID_INVITE`. |

---

## 4. Test Configuration & Environment
- **Target URLs**: `/signin`, `/signup`, `/accept-invite`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/Authentication/negative-flow/authentication-negative-config.js` (To be created)
- **Credential Role**: Unauthenticated / Disabled User

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/Authentication/negative-flow/authentication-negative.spec.js
```
