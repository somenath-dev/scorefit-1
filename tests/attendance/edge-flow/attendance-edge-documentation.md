# ScoreFit Attendance Page Edge Flow Documentation

This document outlines all possible end-to-end (E2E) edge flow scenarios, boundary conditions, and divergence rules for the Attendance and Member Session Redemption modules.

These cases test how the system behaves under boundary states, race conditions, and heuristic calculations, ensuring the UI and database remain consistent.

---

## 📋 Edge & Boundary Flow Scenarios

### 1. TC-EDGE-ATT-01: UI-Derived CHECK_OUT State (Odd/Even Punch Parity)
- **Objective**: Verify that the UI correctly derives and displays `CHECKED_OUT` state based on even punch counts, and `CHECKED_IN` on odd punch counts, even though all database writes are logged as `CHECK_IN`.
- **Workflow / Steps**:
  1. Create a manual punch for a member (1st punch -> odd count).
  2. Verify UI shows member state as "Checked In".
  3. Create a second manual punch for the same member on the same day (2nd punch -> even count).
  4. Verify UI shifts the derived status to "Checked Out".
- **Expected Behavior**: UI derives the status dynamically from the counts of punches matching the current day.

### 2. TC-EDGE-ATT-02: AI Habit Score Boundary (0 Visits)
- **Objective**: Verify that a member with 0 recent visits displays the fallback minimum AI Habit Score of 10, preventing divide-by-zero or zero-value calculations.
- **Workflow / Steps**:
  1. Access the `AIInsightsDashboard` for a member with no punch records.
  2. Locate the habit score metric.
- **Expected Behavior**: The habit score displays `10` (the minimum fallback threshold defined in the logic `(recentLogs/30)*100*1.5` with a `min 10`).

### 3. TC-EDGE-ATT-03: Inactivity Nudge Transition (Joined Exactly 7 Days Ago)
- **Objective**: Verify that the inactivity cron nudge does not target members who joined less than or equal to 7 days ago.
- **Workflow / Steps**:
  1. Set a member's join date to exactly 7 days ago (and ensure they have no punches).
  2. Run or trigger inactivity logic.
- **Expected Behavior**: The cron logic skips this member (rules state: skip if joined < 7 days ago).

### 4. TC-EDGE-ATT-04: Staff Clock-In Double Trigger (Idempotency)
- **Objective**: Ensure that double-clicking the Clock-In/Clock-Out button rapidly does not register duplicate consecutive punches in the same minute.
- **Workflow / Steps**:
  1. Access `/tracking`.
  2. Double-click the "Clock In" button within a few milliseconds.
- **Expected Behavior**: Only one punch document is registered, and subsequent actions are disabled during processing.

### 5. TC-EDGE-ATT-05: Redeeming Session on Expiry Date boundary
- **Objective**: Ensure a member session can be successfully redeemed on its exact expiration date (e.g., `endDate === today`).
- **Workflow / Steps**:
  1. Locate a session plan with `endDate` set to the current date.
  2. Attempt to redeem one session.
- **Expected Behavior**: The transaction succeeds because `endDate` is inclusive, allowing active status up to the end of the day.

### 6. TC-EDGE-ATT-06: Snoozer List Risk Band Transitions (Boundaries)
- **Objective**: Verify that the Snoozer list groups members into the correct risk bands on the exact boundary days (7, 14, and 21 days).
- **Workflow / Steps**:
  1. Select a member whose last punch was exactly 7 days ago (verify grouping: Low Risk).
  2. Select a member whose last punch was exactly 14 days ago (verify grouping: Medium Risk).
  3. Select a member whose last punch was exactly 21 days ago (verify grouping: High Risk).
- **Expected Behavior**: Members transition dynamically between risk bands on the boundary dates.

---

## 🛠️ References & Configuration

- Configuration Details: [attendance-config.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/attendance/positive-flow/attendance-config.js)
- Happy Path Scenario Reference: [attendance-positive-documentation.md](file:///c:/appspade%20technologies/scorefit-e2e/tests/attendance/positive-flow/attendance-positive-documentation.md)
