# Scorefit Dev (`SD`) — Backlog Bug-Fix & Feature Request Report

- **Project:** `Scorefit Dev` (`SD`) — `https://appspade.atlassian.net`
- **Board / Section:** **`SD board` → Backlog** *(Note: `SD Sprint 4` does not exist yet — active sprints are `SD Sprint 1` [closed], `SD Sprint 2` [closed], and `SD Sprint 3` [active].)*
- **Report Date:** 21 Dec 2026
- **Total Issues in Backlog:** **`30`** — **`25` Bugs**, **`4` Feature Requests (Stories)**, **`1` Task** (All `Status: To Do`, all `Unassigned`)
- **Audience:** Developers & Engineering Lead (ready-to-work bug-fix copy, plain English)

> **Important Note on Priority:** Every ticket currently shows **`Medium`** in Jira (the default priority when created). Below, all 30 items are re-ordered into **QA-Recommended Fix Priority (`P0 Critical` → `P1 High` → `P2 Medium` → `P3 Low`)** based on business impact, data safety, and user blockers so developers know what to fix first.

---

## Quick Summary & Dev Fix Order

| Recommended Priority | Bugs | Tasks | Feature Requests | Total | Focus |
|---|---:|---:|---:|---:|---|
| **`P0 — Critical`** | 1 | 0 | 0 | **1** | Active members wrongly cancelled on partial refund |
| **`P1 — High`** | 4 | 1 | 0 | **5** | Security, wrong status sync, past leaves, mobile blocker, RBAC |
| **`P2 — Medium`** | 10 | 0 | 3 | **13** | Header/layout bugs, validation, payslip defects, key UX stories |
| **`P3 — Low`** | 10 | 0 | 1 | **11** | 9 default-value inputs (1 shared fix!) + Payroll UX + label copy |
| **Total** | **25** | **1** | **4** | **30** | **100% of Backlog (`SD-528`, `SD-537`–`SD-565`)** |

### Quick-Win Tip for Developers
**9 of the 30 tickets (`30%` of the backlog!) share the exact same root cause** — numeric inputs pre-filled with `'0'`, `'200'`, or `'300'` instead of starting empty with a placeholder:
- `SD-537`, `SD-539`, `SD-540`, `SD-541`, `SD-542`, `SD-543`, `SD-544`, `SD-545`, `SD-546`
- Fixing the shared numeric/currency input component once closes **all 9 tickets together**.

---

## Part 1: Bugs & Access Task (`26` Items — Ordered by Fix Priority)

### P0 — Critical (`1` Bug — Fix First)

- [ ] **`SD-538`** · **Bug** · *Sales → Orders → Correct Sale* · [Open in Jira](https://appspade.atlassian.net/browse/SD-538) *(2 screenshots)*
  - **Title:** Refunding a small partial amount immediately cancels the member's plan and makes them inactive
  - **What is wrong:** Refunding a small/token amount (e.g., `₹200` on a `₹2,500` plan, with the item checkbox unchecked) immediately changes the member's Session Plan to `cancelled` and shows `No membership` (inactive).
  - **Clue for dev:** The `"Update membership, sessions, bookings, and product stock where applicable"` checkbox is checked by default.
  - **What the fix should do:** Partial/token refunds should only record the refund and lower the balance — never cancel an active plan unless it's a full refund or staff explicitly pick cancel.

---

### P1 — High (`4` Bugs + `1` Task)

- [ ] **`SD-558`** · **Bug** · *Staff → Own Profile* · [Open in Jira](https://appspade.atlassian.net/browse/SD-558) *(1 screenshot)*
  - **Title:** Admin can still view or change their own Role on their own profile
  - **What is wrong:** On an Admin's own profile, `Active` is locked (`"You can't deactivate your own account."`), but `Role` dropdown and `View Role Access` are still enabled.
  - **What the fix should do:** Lock/disable `Role` (with a note like `"You can't change your own role"`) and hide/disable `View Role Access` on one's own account to prevent accidental lockout.

- [ ] **`SD-553`** · **Bug** · *Staff → Leaves → My requests* · [Open in Jira](https://appspade.atlassian.net/browse/SD-553) *(1 screenshot)*
  - **Title:** Notification says leave is "rejected", but request card still shows "Pending"
  - **What is wrong:** After rejecting a leave request, the Notification popup says `"Your leave was rejected"`, but the card under `My requests` stays `Pending` (with `Withdraw` active) and the balance card still says `"1 day pending"`.
  - **What the fix should do:** Sync status immediately so the card updates to `Rejected` (remove `Withdraw`) and the balance stops counting it as pending.

- [ ] **`SD-555`** · **Bug** · *Staff → Leaves → Apply for leave* · [Open in Jira](https://appspade.atlassian.net/browse/SD-555) *(2 screenshots)*
  - **Title:** Staff can apply for leave on past dates
  - **What is wrong:** `Apply for leave` lets staff pick past dates (e.g., `01-12-2026` or `10-12-2026` on `16-12-2026`) and submits them as `Pending` with an active `Approve` button.
  - **What the fix should do:** Disable past dates in `From` / `To` date pickers and reject past-date submissions with a clear error message.

- [ ] **`SD-557`** · **Bug** · *Staff → Edit Profile (Mobile `360×640`)* · [Open in Jira](https://appspade.atlassian.net/browse/SD-557) *(2 screenshots)*
  - **Title:** Step switcher missing — cannot open Steps 2, 3, or 4 on mobile view
  - **What is wrong:** Mobile shows static `"Step 1 of 4"` text and only `Cancel` / `Save` buttons — no clickable steps or `Next` / `Back` buttons. Users are stuck on `Basic Details`.
  - **What the fix should do:** Add clickable step tabs/dropdown or `Next` / `Back` buttons on mobile so all 4 steps are reachable. *(Best fixed alongside `SD-560`.)*

- [ ] **`SD-528`** · **Task** · *RBAC / Permissions* · [Open in Jira](https://appspade.atlassian.net/browse/SD-528)
  - **Title:** `[RBAC]` Receptionist must have full permissions across all modules
  - **What is wrong:** Receptionist users have restricted/incomplete access in one or more modules during front-desk operations.
  - **What the fix should do:** Grant Receptionist the intended view/add/edit/manage permissions across modules. *(Confirm with Product whether Settings/Billing/Role Management should stay Admin-only before expanding.)*

---

### P2 — Medium (`10` Bugs)

- [ ] **`SD-547`** · **Bug** · *Top Header / Global Search (`Ctrl+K`)* · [Open in Jira](https://appspade.atlassian.net/browse/SD-547) *(3 screenshots)*
  - **Title:** Notification and Profile icons disappear after using `Ctrl+K` shortcut
  - **What is wrong:** Toggling Global Search with `Ctrl+K` makes the top-right Notification bell and Profile avatar disappear.
  - **What the fix should do:** Keep both header icons visible and clickable before, during, and after `Ctrl+K`.

- [ ] **`SD-548`** · **Bug** · *Training → New Diet Plan → Food Builder* · [Open in Jira](https://appspade.atlassian.net/browse/SD-548) *(1 screenshot)*
  - **Title:** Food `"AMOUNT"` box silently accepts `"0-50"`, then becomes blank after saving
  - **What is wrong:** Typing `"0-50"` in `AMOUNT` shows no warning; after saving and reopening the meal popup, the box is completely blank.
  - **What the fix should do:** Accept only valid positive numbers and show a clear inline error instead of silently clearing on save.

- [ ] **`SD-554`** · **Bug** · *Staff → Profile → Step 4: Payment Information* · [Open in Jira](https://appspade.atlassian.net/browse/SD-554) *(1 screenshot)*
  - **Title:** `"Account holder name"` should take the staff member's own name by default
  - **What is wrong:** Under `Bank transfer`, the box does not auto-fill with the staff member's own name (and accepts invalid symbols like `@#@$$$#%#$$`).
  - **What the fix should do:** Pre-fill with the staff member's name by default (editable), and validate to allow only valid name characters.

- [ ] **`SD-551`** · **Bug** · *Staff List* · [Open in Jira](https://appspade.atlassian.net/browse/SD-551) *(1 screenshot)*
  - **Title:** No option to delete existing staff members (only `"Archive"` is available)
  - **What is wrong:** The `⋮` row action menu shows only `Archive`, with no way to delete test/duplicate staff records.
  - **What the fix should do:** Add a `Delete` action with confirmation (or inside `Archived` tab if active staff must be archived first — confirm with Product for payroll history safety).

- [ ] **`SD-565`** · **Bug** · *Staff → Payroll (Smaller Desktop Window)* · [Open in Jira](https://appspade.atlassian.net/browse/SD-565) *(2 screenshots)*
  - **Title:** Status badges overlap `"Leaves"` tab and clip behind `">"` arrow in smaller window
  - **What is wrong:** Resizing narrower causes `"3 without salary"` to overlap `Leaves`, clips `"1 not in this draft"` to `"ft"` behind `>`, and hides `Payroll`.
  - **What the fix should do:** Wrap status badges cleanly onto a separate line below the tabs at narrower widths.

- [ ] **`SD-564`** · **Bug** · *Plans & Setup → Facility Plans (Mobile `360×640`)* · [Open in Jira](https://appspade.atlassian.net/browse/SD-564) *(1 screenshot)*
  - **Title:** `"All / Locker / Bath"` filter bar cannot be scrolled on mobile
  - **What is wrong:** `All 5 | Locker 1 | Bath 1` does not scroll horizontally on mobile, so remaining facility types (e.g., `Custom`) cannot be reached.
  - **What the fix should do:** Enable smooth horizontal scrolling (or wrap pills cleanly) on mobile.

- [ ] **`SD-559`** · **Bug** · *Top Header (Mobile `360×640`)* · [Open in Jira](https://appspade.atlassian.net/browse/SD-559) *(2 screenshots)*
  - **Title:** Subscription Status pill is not visible on mobile viewport
  - **What is wrong:** The `"Growth Active · Renews 22 Sep 2027"` / `Open billing` pill disappears completely on mobile.
  - **What the fix should do:** Show a compact version inside the mobile header or mobile menu/drawer.

- [ ] **`SD-556`** · **Bug** · *Staff → Leaves → Apply for leave* · [Open in Jira](https://appspade.atlassian.net/browse/SD-556) *(1 screenshot)*
  - **Title:** `"Half day"` toggle turns on/off when clicking empty space beside it
  - **What is wrong:** Clicking anywhere in the blank space to the right of `"Half day"` flips the switch accidentally.
  - **What the fix should do:** Shrink the clickable label wrapper to hug only the switch and `"Half day"` text.

- [ ] **`SD-562`** · **Bug** · *Staff → Payroll → Print Payslip* · [Open in Jira](https://appspade.atlassian.net/browse/SD-562) *(2 screenshots)*
  - **Title:** Inconsistent hours rounding and confusing/duplicate wording on payslip
  - **What is wrong:** `9.9 h` rounds to `10 Hours` on print slip; `"INR ... Rupees Only"` repeats currency; Draft slips lack `"DRAFT"` watermark; `Before joining` days called `"unpaid days"`; `"Paid by"` shows raw ID `47846516545`.
  - **What the fix should do:** Match hours rounding, use one currency label, add `"DRAFT"` watermark on unapproved slips, fix footnote text, and display a readable `"Paid by"` name/method.

- [ ] **`SD-561`** · **Bug** · *Staff → Payroll → Print Payslip* · [Open in Jira](https://appspade.atlassian.net/browse/SD-561) *(1 screenshot)*
  - **Title:** Company logo is missing from payslip header
  - **What is wrong:** Printed/PDF payslip shows only text (`Demogym`, branch, address, contact) with no visible company logo.
  - **What the fix should do:** Render the gym/company logo reliably in both preview tab and printed/PDF output.

---

### P3 — Low (`10` Bugs — `9` Share One Root Cause!)

#### Batch Fix: Pre-Filled Numeric Input Defaults (`9` Bugs — Fix Together in 1 PR!)
*Expected behavior for all 9:* Start input **empty** with a light placeholder hint (e.g., `"0"` or `"Enter amount"`), OR strip leading zeros immediately while typing.

| Key | Module / Modal | Field | Current Pre-Filled Value | Jira |
|---|---|---|---|---|
| **`SD-537`** | Sales → Orders → Correct Sale (`Refund Money`) | `Refund amount` | `'0'` *(typing `200` → `0200`)* | [Link](https://appspade.atlassian.net/browse/SD-537) |
| **`SD-543`** | Plans & Setup → Packages → New package (Step 3) | `Discount Percent` | `'0'` *(typing `50` → `050`)* | [Link](https://appspade.atlassian.net/browse/SD-543) |
| **`SD-539`** | Plans & Setup → Create Plan | `Price*` | `'0'` (`₹ 0`) | [Link](https://appspade.atlassian.net/browse/SD-539) |
| **`SD-540`** | Plans & Setup → Create Service (`Paid`) | `Price` | `'0'` (`₹ 0`) | [Link](https://appspade.atlassian.net/browse/SD-540) |
| **`SD-541`** | Plans & Setup → Create Facility Plan (`PAID`) | `Deposit` | `'0'` (`₹ 0`) | [Link](https://appspade.atlassian.net/browse/SD-541) |
| **`SD-544`** | Plans & Setup → Create Fee | `Amount` | `'0'` (`₹ 0`) | [Link](https://appspade.atlassian.net/browse/SD-544) |
| **`SD-545`** | Staff → Profile → Step 2: Salary Details (Allowance) | `Monthly` | `'0'` (`₹ 0`) | [Link](https://appspade.atlassian.net/browse/SD-545) |
| **`SD-542`** | Plans & Setup → Create Facility Plan (`PAID`) | `Price` | `'300'` (`₹ 300`) | [Link](https://appspade.atlassian.net/browse/SD-542) |
| **`SD-546`** | Staff → Profile → Step 2: Salary Details (Prof. Tax) | `Per month` | `'200'` (`₹ 200`) | [Link](https://appspade.atlassian.net/browse/SD-546) |

#### Other P3 Bug (`1` Item)
- [ ] **`SD-563`** · **Bug** · *Staff → Payroll → Monthly payroll* · [Open in Jira](https://appspade.atlassian.net/browse/SD-563) *(1 screenshot)*
  - **Title:** Missing staff search, filters, bulk checkboxes, and `"Save changes"` reset
  - **What is wrong:** Top bar only searches members/sales; no role/status/PT filters or bulk checkboxes; inside the Payslip drawer, `Save changes` stays enabled even after saving finishes.
  - **What the fix should do:** Disable `Save changes` after save succeeds (quick fix), and plan staff search, filters, and checkboxes for Payroll.

---

## Part 2: Feature Requests / Stories (`4` Items — Ordered by Priority)

- [ ] **`SD-560`** · **`P2 Medium`** · *Staff → Edit Profile Popup* · [Open in Jira](https://appspade.atlassian.net/browse/SD-560) *(1 screenshot)*
  - **Title:** `[Feature Request]` Add `"Save & Next"` button and make `"Save"` close the popup
  - **What to build:** Add **`Save & Next`** on Steps 1–3 to save and advance; make **`Save`** save and close the popup right away (Step 4 needs only `Save`); update `"Open any step; Save keeps you on it"` subtitle. *(Pair with **`SD-557`**.)*

- [ ] **`SD-549`** · **`P2 Medium`** · *Training → Diet → Food Builder* · [Open in Jira](https://appspade.atlassian.net/browse/SD-549) *(1 screenshot)*
  - **Title:** `[Feature Request]` Add `Select` / `Select All` checkboxes for bulk delete
  - **What to build:** Add a checkbox per food row, a header `"Select all"` checkbox, and a `"Delete selected"` button when 1+ rows are checked. *(Prerequisite for **`SD-550`**.)*

- [ ] **`SD-550`** · **`P2 Medium`** · *Training → Diet → Food Builder* · [Open in Jira](https://appspade.atlassian.net/browse/SD-550) *(1 screenshot)*
  - **Title:** `[Feature Request]` Show delete confirmation popup before removing food items
  - **What to build:** Before removing any single food row or multiple selected rows (from `SD-549`), show a confirmation popup (`Cancel` / `Delete`) to prevent accidental deletion.

- [ ] **`SD-552`** · **`P3 Low`** · *Staff → Add Staff → Step 1: Basic Details* · [Open in Jira](https://appspade.atlassian.net/browse/SD-552) *(1 screenshot)*
  - **Title:** `[Feature Request]` Label whether Shift timing picker uses 24-hour or 12-hour format
  - **What to build:** Add clear text above/next to `Shift timing` (`Starts` / `Ends`) stating `24-hour format` or `12-hour format (AM/PM)`.

---

## Suggested Sprint Execution Plan

1. **Day 1 (Critical + Security + Data Integrity):** `SD-538`, `SD-558`, `SD-553`, `SD-555`, `SD-548`
2. **Day 2 (Shared Quick-Win PR + Mobile Blockers):** All **9** default-value bugs (`SD-537`, `SD-539`–`SD-546`) + `SD-557` + `SD-560`
3. **Day 3 (UI Overlaps, Payslip & Remaining Bugs):** `SD-547`, `SD-554`, `SD-565`, `SD-564`, `SD-559`, `SD-556`, `SD-561`, `SD-562`, `SD-563` (reset fix), `SD-552`
4. **Product Clarification Needed Before Building:** `SD-528` (exact Receptionist scope), `SD-551` (Delete vs Archive-only for staff with payroll history)
5. **Follow-Up Feature Pair:** `SD-549` → `SD-550` (bulk select + delete confirmation in Diet Food Builder)
