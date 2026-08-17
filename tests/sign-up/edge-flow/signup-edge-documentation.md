# ScoreFit Sign-Up Page Edge Flow E2E Documentation

This documentation covers the edge cases, boundary conditions, and stress inputs for the Sign-Up registration page (`https://scorefit-dev.web.app/signup`).

## Overview
These scenarios verify the robustness of the registration interface against unusual inputs, rapid user interactions, and boundary validation conditions during account creation.

---

## Automated Test Scenarios

### 1. TC-EDGE-SIGNUP-01: Rapid Double Click on "Sign Up"
- **Objective**: Ensure the system prevents duplicate tenant/user creation requests when a user rapidly clicks the submission button.
- **Pre-condition**: Navigated to `/signup`.
- **Action**: 
  - Fill in all required fields with valid registration data.
  - Double-click or rapidly click the "Sign Up" button multiple times.
- **Expected Client-Side Behavior**: The UI disables the button and shows a loading state after the first click. Only one registration request is dispatched to the backend, and the user is redirected safely without duplicate accounts or 500 server errors.

### 2. TC-EDGE-SIGNUP-02: Extreme Input Length Validation
- **Objective**: Verify how the system handles excessively long strings in the registration fields (Gym Name, User Name, Email).
- **Pre-condition**: Navigated to `/signup`.
- **Action**:
  - Input a string exceeding 255 characters in the Gym Name and Full Name fields.
  - Input a highly complex/long string in the email field.
  - Click "Sign Up".
- **Expected Client-Side Behavior**: The system safely processes the request. It should either truncate the input gracefully, or return a standard "Input too long" or "Invalid format" error without freezing the UI or exposing a stack trace.

### 3. TC-EDGE-SIGNUP-03: Password and Confirm Password Whitespace Mismatch
- **Objective**: Verify that the password confirmation logic handles trailing whitespace securely and accurately.
- **Pre-condition**: Navigated to `/signup`.
- **Action**:
  - Enter a valid password (e.g., `SecurePass123!`).
  - Enter the same password but with a trailing space in the Confirm Password field (e.g., `SecurePass123! `).
  - Attempt to sign up.
- **Expected Client-Side Behavior**: Client-side validation accurately catches the strict mismatch and prevents submission, prompting the user that passwords do not match.

### 4. TC-EDGE-SIGNUP-04: Non-Standard Characters in Gym Name
- **Objective**: Ensure the system does not break or suffer injection when non-standard characters and emojis are used for the Tenant/Gym Name.
- **Pre-condition**: Navigated to `/signup`.
- **Action**:
  - Enter complex characters (e.g., `<script>alert(1)</script>`, `Gym 🏋️‍♂️ & Fitness'`) into the Gym Name.
  - Complete the remaining fields and submit.
- **Expected Client-Side Behavior**: The UI accepts valid unicode characters (like emojis) but properly escapes or rejects HTML/script tags. If successful, the dashboard later renders the name securely without XSS execution.

---

## Execution Command

When the edge test script is implemented, run it from the project root using:
```bash
npx playwright test tests/sign-up/edge-flow/signup-edge.spec.js
```
