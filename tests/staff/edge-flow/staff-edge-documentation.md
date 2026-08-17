# ScoreFit Staff Page Edge Flow E2E Documentation

This documentation covers the edge cases, boundary conditions, and stress inputs for the Staff Management interface (`https://scorefit-dev.web.app/staff`).

## Overview
These scenarios verify the system's resilience when handling boundary inputs, special characters, and potential race conditions during the creation, editing, and management of staff profiles and RBAC (Role-Based Access Control) assignments.

---

## Automated Test Scenarios

### 1. TC-EDGE-STAFF-01: Extreme Input Lengths for Staff Profiles
- **Objective**: Ensure the system handles excessively long strings in staff profile creation without breaking the database or UI layout.
- **Pre-condition**: Logged in as Administrator.
- **Action**: 
  - Click "Add Staff".
  - Input a string exceeding 255 characters for the staff First Name, Last Name, and an equally long valid email format (e.g. `a...a@example.com`).
  - Attempt to save.
- **Expected Client-Side Behavior**: The UI either gracefully truncates the input, restricts the character count natively, or displays a clean validation error without breaking the layout or crashing.

### 2. TC-EDGE-STAFF-02: Rapid Role Toggling (RBAC)
- **Objective**: Verify that rapid assignment and unassignment of roles/permissions do not result in corrupted state or race conditions.
- **Pre-condition**: Logged in as Administrator.
- **Action**:
  - Open a staff member's profile for editing.
  - Rapidly check and uncheck multiple permission toggles (e.g., `payments:read`, `members:write`) multiple times.
  - Click "Save".
- **Expected Client-Side Behavior**: The UI accurately captures the *final* state of the toggles. The backend successfully processes the payload without data corruption.

### 3. TC-EDGE-STAFF-03: Emojis and Special Characters in Search
- **Objective**: Validate the robustness of the data grid's search filtering when subjected to non-standard character sets.
- **Pre-condition**: Logged in as Administrator.
- **Action**:
  - Enter emojis (e.g., 🏋️‍♂️💪) or complex special characters (`"'; DROP TABLE staff;--`) in the staff search bar.
- **Expected Client-Side Behavior**: The search handles the query safely (likely returning an empty state) without causing unhandled exceptions or SQL injection vulnerabilities.

### 4. TC-EDGE-STAFF-04: Whitespace-Only Required Fields
- **Objective**: Verify that the form prevents submission when required fields contain only whitespace characters.
- **Pre-condition**: Logged in as Administrator.
- **Action**:
  - Click "Add Staff".
  - Input multiple spaces in the "Name" and "Email" fields.
  - Attempt to save.
- **Expected Client-Side Behavior**: The client-side validation trims the input and flags the fields as required, blocking the submission.

---

## Execution Command

When the edge test script is implemented, run it from the project root using:
```bash
npx playwright test tests/staff/edge-flow/staff-edge.spec.js
```
