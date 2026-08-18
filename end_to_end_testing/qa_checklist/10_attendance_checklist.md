# 10 — Attendance Manual & Automation QA Checklist

This checklist translates the ScoreFit Attendance business specification (`docs/business-specification/10-attendance.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify manual punches, staff tracking, and ZKTeco biometric integration concepts.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-ATT-POS-01` | Manual Member Punch (Check-In) | Member exists. | 1. Go to `/attendance`.<br>2. Click Add Punch.<br>3. Select Member.<br>4. Submit. | Punch created with `source: MANUAL`, `punchType: CHECK_IN`. Member's `lastVisitedAt` updates to today. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-ATT-POS-02` | Manual Staff Punch | Staff exists. | 1. Go to `/tracking`.<br>2. Staff clocks in. | Punch created for Staff. `actorType: staff`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-ATT-POS-03` | Biometric Device Punch | ZKTeco Device configured. Member PIN mapped. | 1. Trigger HTTP post to `zktecoListener` with valid ATTLOG payload. | Punch created with `source: BIOMETRIC`. `lastVisitedAt` updated. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-ATT-POS-04` | Redeem Member Session | Member has active PT session pack. | 1. Open Member Details > Sessions.<br>2. Click Redeem.<br>3. Confirm. | `redeemedSessions` increments by 1. Redemption receipt created. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify redemption limits and unmapped device handling.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-ATT-NEG-01` | Redeem Empty Session Pack | Member has session pack with 0 remaining sessions. | 1. Attempt to redeem session. | Redeem button is disabled, or backend transaction rejects if forced. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-ATT-NEG-02` | Redeem for Inactive Member | Member is `inactive`. | 1. Attempt to redeem session. | UI or backend transaction blocks redemption (`canRedeemMemberSession` fails). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-ATT-NEG-03` | Unmapped Biometric PIN | ATTLOG contains PIN `9999` not linked to any member/staff. | 1. Send ATTLOG to listener. | Listener processes successfully but creates NO punch record. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify inactivity crons and redemption lifecycle completion.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-ATT-EDGE-01` | Session Pack Exhaustion | Pack has 1 session remaining. | 1. Redeem the final session. | `redeemedSessions` == `totalSessions`. Pack `status` changes to `completed`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-ATT-EDGE-02` | Inactivity Nudge | Member joined > 7 days ago. `lastVisitedAt` > 7 days ago. | 1. Trigger `checkInactivity` cron via HTTP. | Push notification `MEMBER_INACTIVITY` generated for the member. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Attendance

When writing the `10_attendance.spec.js` file, strictly adhere to these module-specific rules:

1. **External Integration Testing (Pos-03, Neg-03):**
   - Use the Playwright API context (`request.post()`) to simulate the ZKTeco device sending raw text payload (ATTLOG) to the Cloud Function endpoint. Assert on the database output.
2. **Session Pack Redemption Isolation:**
   - Member sessions fall under module `20` but are tested here based on BA spec overlap. Use POS to sell a 1-session pack to a test member, redeem it, and assert the status changes to `completed` in a single isolated test flow.
