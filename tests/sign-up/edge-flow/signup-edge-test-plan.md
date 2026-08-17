# ScoreFit Sign-Up Page Edge Flow E2E Test Plan

## 1. Objectives
Validate the resilience of the ScoreFit Registration interface against edge case scenarios, ensuring:
- Race conditions (like double-clicking Sign-Up) do not cause duplicate tenant/user creation.
- Boundary inputs (excessively long strings, HTML injections) are safely processed or rejected.
- Password confirmation strictness correctly handles invisible characters (like whitespace).

---

## 2. Scope
This test plan covers E2E UI automation strictly on the registration portal (`https://scorefit-dev.web.app/signup`). It focuses on edge inputs and UI state stress testing, not the standard happy path account creation.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-SIGNUP-01** | Rapid Double Click Sign Up | Rapidly click the "Sign Up" button with valid form data. | Button is disabled after first click; single account created. |
| **TC-EDGE-SIGNUP-02** | Extreme Input Length | Input >255 chars in Gym Name and Full Name fields. | Form validates safely; rejects or truncates without UI crash. |
| **TC-EDGE-SIGNUP-03** | Whitespace Password Mismatch | Input a password, and a confirm password with a trailing space. | Validation blocks submission; strict mismatch caught. |
| **TC-EDGE-SIGNUP-04** | Non-Standard Gym Name | Input emojis and HTML tags in the Gym Name field. | Handled safely, HTML escaped or rejected without XSS. |

---

## 4. Test Configuration & Environment
- **Target URL**: `https://scorefit-dev.web.app/signup`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/sign-up/edge-flow/signup-edge-config.js` (To be created)
- **Credential Role**: New unauthenticated user

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/sign-up/edge-flow/signup-edge.spec.js
```
