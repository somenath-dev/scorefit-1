# 04 — Leads Manual & Automation QA Checklist

This checklist translates the ScoreFit Leads business specification (`docs/business-specification/04-leads.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify lead capture, follow-up logging, and conversion.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-LEAD-POS-01` | Create New Lead | User has `leads:create`. | 1. Go to `/leads`<br>2. Click Add Lead<br>3. Fill name and phone<br>4. Submit | Lead created with `stage: new`, `priority: warm`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-POS-02` | Log Follow-up & Auto-advance | Lead exists in `new` stage. | 1. Open Lead details<br>2. Log a Call or WhatsApp note<br>3. Submit | Follow-up logged. Stage auto-advances to `contacted`. `nextFollowUpDate` set. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-POS-03` | Convert Lead to Member | Lead exists, stage is `contacted`. | 1. Open Lead details<br>2. Click Convert<br>3. Confirm | Member created (`status: inactive`). Lead marked `won` + `isArchived`. Lead removed from active list. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-POS-04` | Mark Lead as Lost | Lead exists. | 1. Open Lead details<br>2. Click Mark Lost<br>3. Enter reason and confirm | Lead stage changes to `lost`. Not archived (still visible). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-POS-05` | QR Code Lead Capture | Authenticated member-app user. | 1. Trigger `verifyQrScan` Cloud Function with app user token. | Lead created with `source: member_app_qr` and `uid` linked. Staff notified. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify required fields and unauthorized access are blocked.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-LEAD-NEG-01` | Missing Required Fields | On Add Lead form. | 1. Leave name and phone blank.<br>2. Submit | Form blocked by Zod validation. Highlights required fields. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-NEG-02` | Unauthorized Lead Read/Write | Staff user without `leads` permissions. | 1. Navigate to `/leads`. | Page blocks access or shows empty. API denies read. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-NEG-03` | Action on Closed Lead | Lead stage is `won` or `lost`. | 1. Open Lead details. | "Convert" and "Mark Lost" action buttons are hidden. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-NEG-04` | Convert from List Page | On `/leads` list view. | 1. Click Convert action from the list table. | UI shows a stub alert (no actual conversion happens). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Validate scheduled jobs and urgency calculations.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-LEAD-EDGE-01` | Overdue Reminder Notifications | Lead with `nextFollowUpDate` < today. | 1. Mock `nextFollowUpDate` to yesterday.<br>2. Trigger `checkLeadFollowUps` job. | Notification sent to assigned staff (or all branch staff if unassigned). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-EDGE-02` | Exclude Lost/Won from Reminders | Lead is `lost`, but has overdue follow-up. | 1. Trigger `checkLeadFollowUps` job. | No notification is sent. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-LEAD-EDGE-03` | Edit Stage Manually | Lead is `new`. | 1. Edit lead and manually select `trial` stage.<br>2. Save | Form saves successfully (stage transitions are advisory, not enforced). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Leads

When writing the `04_leads.spec.js` file, strictly adhere to these module-specific rules:

1. **Page Object Models:** 
   - Create `LeadsPage.js` and `LeadViewPage.js`.
2. **Scheduled Job Testing (Edge-01, Edge-02):**
   - Testing follow-up reminders requires bypassing the UI. Use Firebase Admin to seed an overdue lead into Firestore, then trigger the `checkLeadFollowUps` HTTP callable, and finally assert that the FCM payload was generated.
3. **QR Capture Testing (Pos-05):**
   - The QR flow is external. Use an API request context to directly call the `verifyQrScan` Cloud Function, passing a mocked member-app token, and assert the lead appears in the CRM list.
4. **Data Isolation:**
   - Lead conversions (Pos-03) create Members. Ensure this test runs in an isolated tenant or cleans up the generated Member document `afterAll` so it doesn't pollute the member counts for other suites.
