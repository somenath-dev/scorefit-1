# ScoreFit Attendance Positive Flow E2E Test Plan

## 1. Objectives
Validate all standard positive interactions on the Attendance page of the ScoreFit application, ensuring:
- Manual attendance check-ins can be logged successfully for both members and staff.
- Autocomplete person selection works accurately to search and map individuals.
- Punch records are persisted and appear in the attendance log table.
- Staff time tracking pairs sequential check-ins and check-outs for staff shifts.
- Retention analytics and snooze reports load successfully with accurate calculated risk metrics.

---

## 2. Scope
This test plan covers E2E UI automation on the `/attendance` and `/tracking` routes. It is restricted to positive flows (expected success paths) under valid authorization.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-POS-ATT-01** | Create Manual Member Check-In | Navigate to `/attendance`, select "Member", autocomplete-search a member, write a note, and save. | Check-in punch is successfully registered and visible in the log. |
| **TC-POS-ATT-02** | Create Manual Staff Check-In | Navigate to `/attendance`, select "Staff", autocomplete-search a staff member, write a note, and save. | Check-in punch is successfully registered and visible in the log. |
| **TC-POS-ATT-03** | Verify Staff Shift Pairing | Navigate to `/tracking`, perform shift check-in and check-out tracking for staff shifts. | Shift check-in/out pairing is recorded sequentially without errors. |
| **TC-POS-ATT-04** | Verify Attendance Analytics & Reports | Navigate to `/reports/attendance` (Snoozer list and heatmaps). | Analytics dashboards, floor-density heatmaps, and Snoozer lists load successfully. |

---

## 4. Test Configuration & Environment
- **Target URLs**: 
  - Attendance Log: `https://scorefit-dev.web.app/attendance`
  - Staff Tracking: `https://scorefit-dev.web.app/tracking`
  - Reports: `https://scorefit-dev.web.app/reports/attendance`
- **Automation Framework**: Playwright JS
- **Config file**: `Attendance_config.js` (to be defined)
- **Credential Role**: Administrator

---

## 5. Execution Instructions
Run the attendance page positive tests from the project root using:
```bash
npx playwright test MyWork/Attendance/PositiveFlow/Attendance_positive.spec.js
```
