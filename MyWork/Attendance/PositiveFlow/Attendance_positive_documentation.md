# ScoreFit Attendance Positive Flow E2E Documentation

This documentation covers the Playwright E2E automation script defined in [Attendance_positive.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/Attendance/PositiveFlow/Attendance_positive.spec.js).

## Overview
The script automates user sign-in and verifies the happy path user interactions on the ScoreFit Attendance and Tracking pages. It is split into four main test cases:
1. **TC-POS-ATT-01**: Create Manual Member Check-In.
2. **TC-POS-ATT-02**: Create Manual Staff Check-In.
3. **TC-POS-ATT-03**: Verify Staff Shift Pairing.
4. **TC-POS-ATT-04**: Verify Attendance Analytics & Reports.

---

## Configuration
All test variables and parameters are located in [Attendance_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/Attendance/PositiveFlow/Attendance_config.js):
- **urls**: Links for login, attendance log, staff tracking, and reports.
- **credentials**: Admin log in email and password.
- **testData**: Test names for member/staff search and manual notes.

---

## Automated Test Cases

### 1. TC-POS-ATT-01: Create Manual Member Check-In
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Access the `/attendance` page.
  - Click **Manual Punch** button.
  - Set the Type field to "Member" (default).
  - Use the autocomplete dropdown to search for a target member.
  - Enter notes ("Member Check-In Test") and click **Save**.
- **Verification**: Ensure the modal closes and the member's check-in punch record appears in the attendance table.

### 2. TC-POS-ATT-02: Create Manual Staff Check-In
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Access the `/attendance` page.
  - Click **Manual Punch** button.
  - Select Type as "Staff" from the type dropdown.
  - Use the autocomplete dropdown to search for a target staff member.
  - Enter notes ("Staff Check-In Test") and click **Save**.
- **Verification**: Ensure the modal closes and the staff check-in punch record appears in the attendance table.

### 3. TC-POS-ATT-03: Verify Staff Shift Pairing
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Access the `/tracking` page.
  - Perform shift clock-in and clock-out actions sequentially.
- **Verification**: Ensure shifts log accurately under the staff member's context.

### 4. TC-POS-ATT-04: Verify Attendance Analytics & Reports
- **Pre-condition**: Logged in to ScoreFit.
- **Action**:
  - Access the `/reports/attendance` page.
- **Verification**: Verify that the Snoozer list, floor-density heatmap, and PT utilization charts load successfully.

---

## Execution Command

Run the attendance page positive tests from the project root using:
```bash
npx playwright test MyWork/Attendance/PositiveFlow/Attendance_positive.spec.js
```

To run in UI Mode:
```bash
npx playwright test MyWork/Attendance/PositiveFlow/Attendance_positive.spec.js --ui
```
