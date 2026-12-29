# ScoreFit Staff Page Edge Flow E2E Documentation

This document maps the automated Playwright edge tests in [staff-edge.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/staff/edge-flow/staff-edge.spec.js) and test data in [staff-edge-config.js](file:///c:/appspade%20technologies/scorefit-e2e/tests/staff/edge-flow/staff-edge-config.js) for the Staff Management feature (`https://scorefit-dev.web.app/staff`).

---

## Configuration & Cleanup Strategy
- **Credentials & URLs:** Loaded strictly from [.env.example](file:///c:/appspade%20technologies/scorefit-e2e/.env.example) via `loadStaffEdgeEnv()` (`dotenv.parse()`).
- **Branch Guard:** `beforeEach` ensures the sidebar branch switcher is set to `Main Branch`.
- **Quota & Cleanup (`serial` + `finally`):** Growth Plan caps `Main Branch` at 10 non-archived staff (`Add Staff` disables at 10). Any test that persists a probe staff runs `archiveAndDeleteStaff()` (`Archive` → `Archived` tab → `Delete permanently`) in `finally` to leave the directory clean.

---

## Automated Test Cases

| ID | Title | Key Locators & Steps | Expected Result |
| --- | --- | --- | --- |
| `TC-EDGE-STAFF-01` | Extreme Profile Input Lengths | Open `Add Staff` → fill `Name` (`260` `A`s), `Phone`, `Role`, enable `Send a login invite after saving`, fill 252-char `Email Address` → click `Save and Continue`. | UI handles extreme lengths without crashing (shows validation error or advances to Step 2 and cleans up). |
| `TC-EDGE-STAFF-02` | View Role Access & Staff Detail Drawer Tabs | Verify `View Role Access` is disabled until `Role` is picked → search `Search modules` for nonexistent query → verify `"No modules match."` → close → open first row in `grid` → switch across `Overview`, `Insights`, `Attendance`, `Leaves`, `Payroll`. | Role access empty state and all 5 Staff Detail Drawer tabs switch cleanly without errors. |
| `TC-EDGE-STAFF-03` | Complex Character & Payload Search | Fill `Search staff...` with emojis + SQL/XSS-like string (`🏋️‍♂️💪 "'; DROP TABLE staff;--`) → inspect `Clear search`, chip `Search: “...”`, and grid → click `Clear search`. | Displays `"No rows"` safely and restores rows after clearing. |
| `TC-EDGE-STAFF-04` | Required Name & Login Invite Email Validation | Submit empty `Name` → fill `Name`, check `Send a login invite after saving`, submit whitespace `Email Address`, then invalid email (`not-an-email`). | Shows `"Name is required"`, `"Enter an email to send the invite."`, and `"Invalid email address"`. |
| `TC-EDGE-STAFF-05` | Whitespace-Only & Padded Search Query Handling | Fill `Search staff...` with 10 spaces, clear, then search `"  Trainer  "`. | Grid remains stable on spaces-only input; padded search renders trimmed chip `Search: “Trainer”`. |
| `TC-EDGE-STAFF-06` | Salary Details Boundary Validation | Create probe staff → on Step 2 test `Casual leave`=`366`, `Basic`=`150`, `PT pay per session`=`-50`, and toggle `Per day` ↔ `Monthly salary`. | Shows `"Whole days, 0 to 365"` and `"Invalid input"`, disables `Save and Continue` while invalid, and toggles pay basis cleanly. |
| `TC-EDGE-STAFF-07` | Personal & Payment Step Validation and Completion | Fill required `Monthly CTC` (`25000`) on Step 2 to advance to Step 3 → submit invalid `PAN`/`Personal email`/`PIN code` → clear & advance to Step 4 → test invalid `UPI ID`, short `Account number`, invalid `IFSC` → finish with `Cash`. | Step 3 shows `"Enter a valid PAN..."`, `"Enter a valid email"`, `"Enter a 6-digit PIN code"`; Step 4 shows `"Enter a UPI ID..."`, `"Enter 6 to 20 digits"`, `"Enter a valid IFSC..."`, and `Cash` completes onboarding. |
| `TC-EDGE-STAFF-08` | Archive, Restore & Permanent Delete Lifecycle | Create probe staff (`Skip payroll`) → `more` → `Archive` → check `Archived` tab (`Edit` hidden) → `more` → `Restore` → check `Active` tab → permanent cleanup. | Lifecycle transitions update status filters and row actions cleanly and restore the baseline staff count. |

---

## Execution Commands

```bash
# Run all Staff Edge tests on Chromium
npx playwright test tests/staff/edge-flow/staff-edge.spec.js --project=chromium

# Run a single edge case by ID
npx playwright test --grep "TC-EDGE-STAFF-06" --project=chromium
```
