# ScoreFit MemberPage Positive Flow E2E Documentation

This documentation covers the Playwright E2E automation script defined in [Member_positive.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/MemberPage/PositiveFlow/Member_positive.spec.js).

## Overview
The script automates user sign-in and verifies the happy path user interactions on the ScoreFit MemberPage (`https://scorefit-dev.web.app/members`). It is split into three main test cases:
1. **TC-POS-MEMBER-01**: Create and Verify Member.
2. **TC-POS-MEMBER-02**: Search and Filter Member List.
3. **TC-POS-MEMBER-03**: View Member Profile Details.

---

## Configuration
All test variables and parameters are located in [Member_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/MemberPage/PositiveFlow/Member_config.js):
- **urls**: Links for login and member list pages.
- **credentials**: Admin log in email and password.
- **member**: Dynamically generated test data including name (suffixed with random letters and timestamps), unique phone number, email address, default DOB, gender, and address elements to prevent conflicts.

---

## Automated Test Cases

### 1. TC-POS-MEMBER-01: Create and Verify Member
- **Pre-condition**: Logged in to ScoreFit.
- **Action**: 
  - Access the `/members` page.
  - Click **Add Member** button.
  - Fill out Name, Phone, DOB, Gender, Email, Address, and City.
  - Submit the form by clicking **Create**.
  - Handle the post-creation "Start a sale" modal by clicking **Not Now**.
- **Verification**: Search for the newly created member's name and confirm that their record is visible in the members table.

### 2. TC-POS-MEMBER-02: Search and Filter Member List
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Filter members by clicking the **Active** status chip.
  - Filter members by clicking the **Inactive** status chip.
  - Retrieve the first inactive member name from the list.
  - Input the member name into the search bar.
- **Verification**: Ensure the filtered and searched member details are correctly displayed in the table.

### 3. TC-POS-MEMBER-03: View Member Profile Details
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Click on the first member row in the table.
- **Verification**: Assert that the member detail view/profile container opens and displays the corresponding member's name.

---

## Execution Command

Run the member page positive tests from the project root using:
```bash
npx playwright test MyWork/MemberPage/PositiveFlow/Member_positive.spec.js
```

To run in UI Mode:
```bash
npx playwright test MyWork/MemberPage/PositiveFlow/Member_positive.spec.js --ui
```
