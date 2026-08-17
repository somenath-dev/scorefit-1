# ScoreFit Attendance Edge Flow E2E Test Plan

## 1. Objectives
Validate all edge-case scenarios, boundary thresholds, calculations, and derived state transformations within the ScoreFit Attendance, Staff Tracking, and Member Session modules.

---

## 2. Scope
This test plan focuses on state consistency checks, UI-derived attributes (like check-in/out toggles based on odd/even counts), boundary day criteria for inactivity triggers, and critical transactional transitions on session plans.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-ATT-01** | UI-Derived CHECK_OUT State | Create a second check-in punch on the same day for a member. | UI calculates even counts and displays state as "Checked Out" instead of "Checked In". |
| **TC-EDGE-ATT-02** | AI Habit Score Boundary | View habit score for a member with zero visits. | Habit score shows default floor of 10. |
| **TC-EDGE-ATT-03** | Inactivity Nudge Transition | Check eligibility for a member registered exactly 7 days ago. | Member is excluded from nudges (requires > 7 days). |
| **TC-EDGE-ATT-04** | Staff Clock-In Double Trigger | Double-click Clock In rapidly in tracking screen. | Duplicate logs are prevented, only one punch is written. |
| **TC-EDGE-ATT-05** | Redeeming Session on Expiry Date | Redeem session when current date is the same as plan `endDate`. | Redemption is permitted on the expiration day boundary. |
| **TC-EDGE-ATT-06** | Snoozer List Risk Band Transitions | Group members who are inactive for 7, 14, or 21 days. | Correct bands (Low, Medium, High Risk) are matched on exact threshold values. |

---

## 4. Test Configuration & Environment
- **Automation Framework**: Playwright JS
- **Config file**: [attendance-config.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/attendance/positive-flow/attendance-config.js) (or flow-specific override)
- **Credential Role**: Administrator / Staff

---

## 5. Execution Instructions
Run the attendance page edge tests from the project root using:
```bash
npx playwright test tests/attendance/edge-flow/attendance-edge.spec.js
```
