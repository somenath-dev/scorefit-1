# ScoreFit Staff Page Edge Flow E2E Test Plan

## 1. Objectives
Validate the resilience, boundary validations, and lifecycle edge behaviors of the ScoreFit Staff Management interface (`https://scorefit-dev.web.app/staff`), covering:
- **Directory & Search (`/staff`):** `Staff`/`Global` search tabs, `Search staff...` chip/clear behavior, whitespace/padded search edge cases, emoji/SQL-like payloads (`"No rows"`), and Growth Plan 10-staff seat quota enforcement.
- **Role Access & Detail Drawer:** `View Role Access` module filtering/empty search and 5-tab Staff Detail Drawer navigation (`Overview`, `Insights`, `Attendance`, `Leaves`, `Payroll`).
- **4-Step Staff Onboarding Wizard:** `Basic Details`, `Salary Details`, `Personal Details`, and `Payment Information` field boundaries, validation messages, and disabled-submit guards.
- **Archive / Restore / Permanent Delete Lifecycle:** Row action visibility, status tab transitions (`All`, `Active`, `Inactive`, `Archived`), and seat-quota restoration.

---

## 2. Scope & Known Live Quirks (Observed in UI Exploration)
- **Whitespace-only Name:** Entering spaces only (`'          '`) currently clears `"Name is required"` and saves a blank-trimmed name (`"’s Profile"`).
- **8- and 9-digit Phone numbers (`SD-576`):** `<= 7` digits triggers `"Phone must be exactly 10 digits"`, while `8` or `9` digits currently clears validation.
- **Whitespace-only / Padded Search:** Spaces-only queries hide `Clear search` and the active `Search:` chip while still filtering the grid; padded queries trim the chip label (`Search: “<term>”`) while filtering with spaces.
- **Growth Plan Seat Quota (`BR-11`):** `Add Staff` disables automatically at `10` non-archived staff; tests clean up any created probe staff (`Archive` → `Delete permanently`) to preserve the baseline count.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-STAFF-01** | Extreme Profile Input Lengths | Input 260-char Name and 252-char Invite Email on Step 1. | Handled gracefully without UI crash (validation error or advances cleanly to Step 2 and cleans up). |
| **TC-EDGE-STAFF-02** | View Role Access & Detail Drawer Tabs | Verify `View Role Access` disabled-before-role state, `"No modules match."` search, and rapid switching across all 5 Staff Detail Drawer tabs. | Role access filtering and all 5 detail tabs render cleanly without errors. |
| **TC-EDGE-STAFF-03** | Complex Character & Payload Search | Search staff using emojis and SQL/XSS-like string. | Shows `Clear search` and `Search:` chip, renders `"No rows"`, and restores rows on clear. |
| **TC-EDGE-STAFF-04** | Required Name & Login Invite Email Validation | Submit empty Name, then check Login Invite with whitespace-only and invalid email formats. | Displays `"Name is required"`, `"Enter an email to send the invite."`, and `"Invalid email address"`. |
| **TC-EDGE-STAFF-05** | Whitespace-Only & Padded Search Query Handling | Search whitespace-only string and whitespace-padded term (`"  Trainer  "`). | Grid stays interactive on spaces-only input; padded query renders trimmed chip `Search: “Trainer”`. |
| **TC-EDGE-STAFF-06** | Salary Details Boundary Validation | Enter invalid leave quota (`366`), `Basic > 100`, negative `PT pay`, and toggle `Monthly salary` ↔ `Per day`. | Displays `"Whole days, 0 to 365"` / `"Invalid input"`, disables `Save and Continue` while invalid, and toggles pay basis cleanly. |
| **TC-EDGE-STAFF-07** | Personal & Payment Step Validation & Completion | Fill required `Monthly CTC` on Step 2, test invalid PAN/email/PIN on Step 3 and invalid UPI/Account/IFSC on Step 4, then finish with Cash. | Displays exact field errors on Steps 3–4 (`Save and Continue` stays enabled on Step 3) and finishes onboarding cleanly. |
| **TC-EDGE-STAFF-08** | Archive, Restore & Permanent Delete Lifecycle | Create staff, Archive (verify `Edit` hidden under `Archived`), Restore back to `Active`, then permanently delete. | Status transitions, action menus, and confirmations work cleanly and restore baseline staff count. |

---

## 4. Test Configuration & Environment
- **Target URL:** `${BASE_URL}/staff` (loaded from `.env.example`)
- **Config file:** `tests/staff/edge-flow/staff-edge-config.js`
- **Spec file:** `tests/staff/edge-flow/staff-edge.spec.js`
- **Credentials:** `SCOREFIT_EMAIL` / `SCOREFIT_PASSWORD` from `.env.example`

---

## 5. Execution Instructions
```bash
npx playwright test tests/staff/edge-flow/staff-edge.spec.js --project=chromium
```
