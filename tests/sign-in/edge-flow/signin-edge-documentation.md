# ScoreFit Sign-In Page Edge Flow E2E Documentation

This documentation covers the edge cases, boundary conditions, and stress inputs for the Sign-In authentication page (`https://scorefit-dev.web.app/signin`).

## Overview
These scenarios verify the robustness of the authentication interface against unusual inputs, rapid user interactions, and potential race conditions during the login process.

---

## Automated Test Scenarios

### 1. TC-EDGE-SIGNIN-01: Rapid Double Click on "Sign In"
- **Objective**: Ensure the system prevents duplicate authentication requests when a user rapidly clicks the submission button.
- **Pre-condition**: Navigated to `/signin`.
- **Action**: 
  - Fill in valid email and password.
  - Double-click or rapidly click the "Sign in" button multiple times.
- **Expected Client-Side Behavior**: The UI disables the button and shows a loading state after the first click. Only one authentication request is dispatched to the backend, and the user is redirected safely without duplicate session tokens or crashes.

### 2. TC-EDGE-SIGNIN-02: Extreme Input Length Validation
- **Objective**: Verify how the system handles excessively long strings in the email and password fields.
- **Pre-condition**: Navigated to `/signin`.
- **Action**:
  - Input a string exceeding 255 characters in the email field.
  - Input a string exceeding 255 characters in the password field.
  - Click "Sign in".
- **Expected Client-Side Behavior**: The system safely processes the request. It should either truncate the input gracefully, or return a standard "Invalid credentials" or "Invalid format" error without freezing the UI or exposing a stack trace.

### 3. TC-EDGE-SIGNIN-03: Pure Whitespace Inputs
- **Objective**: Verify that the authentication form correctly trims or rejects fields composed entirely of whitespace.
- **Pre-condition**: Navigated to `/signin`.
- **Action**:
  - Enter multiple spaces in the email field.
  - Enter multiple spaces in the password field.
  - Attempt to sign in.
- **Expected Client-Side Behavior**: The client-side validation catches the empty strings before submission, or the server rejects the request with a standard validation error (e.g., "Email is required").

### 4. TC-EDGE-SIGNIN-04: Rapid Checkbox Toggling
- **Objective**: Ensure internal state is managed correctly when interacting rapidly with form controls before submission.
- **Pre-condition**: Navigated to `/signin`.
- **Action**:
  - Rapidly click the "Keep me signed in" checkbox 10 times, ending in a checked state.
  - Submit the valid login form.
- **Expected Client-Side Behavior**: The checkbox UI remains responsive, internal React state tracks the final value accurately, and the login proceeds with the final intended session persistence configuration.

---

## Execution Command

When the edge test script is implemented, run it from the project root using:
```bash
npx playwright test tests/sign-in/edge-flow/signin-edge.spec.js
```
