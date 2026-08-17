# ScoreFit Members Page Negative Flow Documentation

This document outlines all possible end-to-end (E2E) negative flow scenarios, validation rules, security constraints, and error-handling mechanisms for the Member Directory, Status Management, and Account Linking modules.

These scenarios verify validation enforcement, subscription limit controls, permissions, and security integrity.

---

## 📋 Negative & Validation Flow Scenarios

### 1. TC-NEG-MEM-01: Create Member with Missing Name
- **Objective**: Verify that the system blocks member creation when the name field is empty.
- **Workflow / Steps**:
  1. Access the `/members` page.
  2. Click **Add Member**.
  3. Leave the name field blank, fill a valid 10-digit phone number, and save.
- **Expected Client-Side Behavior**: UI displays a validation message `"Name is required"` and blocks submission.

### 2. TC-NEG-MEM-02: Create Member with 9-Digit Phone Number (Boundary Check)
- **Objective**: Verify that the system blocks member creation when the phone number is less than 10 digits.
- **Workflow / Steps**:
  1. Click **Add Member**.
  2. Enter a valid name but input a 9-digit phone number (e.g., `987654321`).
  3. Save.
- **Expected Client-Side Behavior**: UI displays `"Phone must be exactly 10 digits"` or `"Phone must be at least 10 characters"` and blocks submission.

### 3. TC-NEG-MEM-03: Create Member with 11-Digit Phone Number (Boundary Check)
- **Objective**: Verify that the system blocks member creation when the phone number is greater than 10 digits.
- **Workflow / Steps**:
  1. Click **Add Member**.
  4. Enter a valid name but input an 11-digit phone number (e.g., `98765432100`).
  5. Save.
- **Expected Client-Side Behavior**: UI blocks saving and displays `"Phone must be exactly 10 digits"`.

### 4. TC-NEG-MEM-04: Invalid Email Format Validation
- **Objective**: Verify that entering an invalid email format blocks submission.
- **Workflow / Steps**:
  1. Click **Add Member**.
  2. Enter a valid name and phone.
  3. Fill in the email field with `member#domain.com` (missing `@`).
  4. Save.
- **Expected Client-Side Behavior**: UI flags the email field as invalid and blocks submission.

### 5. TC-NEG-MEM-05: Create Member when Maximum Tenant Count is Reached
- **Objective**: Ensure that member creation is blocked at the database rule level when the tenant has reached its maximum subscription limit (`tenant.memberCount >= maxMembers`).
- **Workflow / Steps**:
  1. Simulating a full tenant state, attempt to create a member.
- **Expected Behavior**: Firestore rules block the write operation, throwing a permission-denied limit error.

### 6. TC-NEG-MEM-06: Direct Modification of Derived Status Fields by Staff
- **Objective**: Prevent staff members from directly updating derived fields (such as access status, pause projections, and archive fields) which are strictly managed by cloud function triggers.
- **Workflow / Steps**:
  1. Attempt to patch the member's `status` or `pauseState` directly via client-side code bypass.
- **Expected Behavior**: Firestore rules block the update with permission denied for derived/pause-projection keys.

### 7. TC-NEG-MEM-07: Linking Already Linked Member Profile
- **Objective**: Ensure a member already linked to one mobile app user profile (`member.uid` exists) cannot be linked to another `uid`.
- **Workflow / Steps**:
  1. Execute `linkMemberProfile` callable for a member that already has a `uid` assigned.
- **Expected Behavior**: The function aborts the transaction and returns a `failed-precondition` exception.

### 8. TC-NEG-MEM-08: Linking Profile with Phone Mismatch
- **Objective**: Ensure profile linking is rejected if the caller's verified phone number does not match the member's record in the database.
- **Workflow / Steps**:
  1. Call `linkMemberProfile` with mismatched caller and database phone numbers.
- **Expected Behavior**: Operation is blocked, throwing a `permission-denied` error.

---

## ⚙️ Security & RBAC Constraints

- **`members:create` Permission**: Creating members without correct write permissions yields `403 Forbidden` errors.
- **Physical Delete Restriction**: Staff updating members cannot delete records directly. Only soft-deletes via callables are permitted. Attempts to issue physical deletes return `403 Forbidden` (reserved for Super Admins).
