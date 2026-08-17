# ScoreFit Sign-In Page Edge Flow E2E Test Plan

## 1. Objectives
Validate the resilience of the ScoreFit Authentication interface against edge case scenarios, ensuring:
- Race conditions (like double-clicking sign-in) do not cause unexpected session behaviors.
- Boundary inputs (excessively long strings, whitespaces) are safely processed or rejected.
- Form controls (like checkboxes) remain stable under rapid interaction.

---

## 2. Scope
This test plan covers E2E UI automation strictly on the login portal (`https://scorefit-dev.web.app/signin`). It focuses on edge inputs and UI state stress testing, not the standard happy path login.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-SIGNIN-01** | Rapid Double Click Sign In | Rapidly click the "Sign In" button with valid credentials. | Button is disabled after first click; login succeeds cleanly. |
| **TC-EDGE-SIGNIN-02** | Extreme Input Length | Input >255 chars in email and password fields. | Form validates safely; rejects as invalid credentials without UI crash. |
| **TC-EDGE-SIGNIN-03** | Whitespace Inputs | Input pure spaces in the email/password fields. | Validation blocks submission or returns standard error. |
| **TC-EDGE-SIGNIN-04** | Rapid Checkbox Toggling | Rapidly toggle the "Keep me signed in" checkbox before login. | Internal state remains consistent; login succeeds. |

---

## 4. Test Configuration & Environment
- **Target URL**: `https://scorefit-dev.web.app/signin`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/sign-in/edge-flow/signin-edge-config.js` (To be created)
- **Credential Role**: Administrator

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/sign-in/edge-flow/signin-edge.spec.js
```
