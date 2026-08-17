# ScoreFit Members Negative Flow E2E Test Plan

## 1. Objectives
Validate all standard negative and validation interactions on the Member Directory page of the ScoreFit application, ensuring:
- Form fields enforce correct string/length constraints (name, phone length, email format).
- Database limit checks and RBAC restrictions reject unauthorised write operations (such as member limit overruns or direct status overrides).
- Linking services enforce phone compliance and reject double-link operations.

---

## 2. Scope
This test plan covers E2E UI and functional automation assertions for member creation forms, validation warnings, and security blockages across the `/members` directory and detail pages.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-NEG-MEM-01** | Create Member with Missing Name | Try to save a new member while leaving the name field empty. | Form validation flags the name field and blocks submission. |
| **TC-NEG-MEM-02** | Create Member with 9-Digit Phone Number | Input a 9-digit phone number in the creation form. | Form validation flags the phone field and blocks submission. |
| **TC-NEG-MEM-03** | Create Member with 11-Digit Phone Number | Input an 11-digit phone number in the creation form. | Form validation flags the phone field and blocks submission. |
| **TC-NEG-MEM-04** | Invalid Email Format Validation | Enter an invalid email format (e.g., `user#domain.com`). | Form validation highlights the email field and blocks saving. |
| **TC-NEG-MEM-05** | Create Member when Limit Reached | Attempt to create a member when tenant member limit is reached. | Firestore rules block the write operation. |
| **TC-NEG-MEM-06** | Direct Modification of Derived Status | Attempt to manually patch member derived status or pause fields. | Firestore security rules reject the update. |
| **TC-NEG-MEM-07** | Linking Already Linked Member | Trigger profile link on a member record that already has a `uid`. | Account linking callable aborts with a failed precondition. |
| **TC-NEG-MEM-08** | Linking Profile with Phone Mismatch | Trigger profile link with mismatched caller/member phone numbers. | Account linking callable aborts with permission denied. |

---

## 4. Test Configuration & Environment
- **Automation Framework**: Playwright JS
- **Config file**: `member-negative-config.js` (to be defined)
- **Credential Role**: Staff / Admin

---

## 5. Execution Instructions
Run the member page negative tests from the project root using:
```bash
npx playwright test tests/members/negative-flow/member-negative.spec.js
```
