# 20 — Training Manual & Automation QA Checklist

This checklist translates the ScoreFit Training business specification (`docs/business-specification/20-training.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify session pack sale, redemption, and workout assignment.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-TRN-POS-01` | Sell Session Pack | Session Plan exists (PT/Class). Member is Active. | 1. Go to POS.<br>2. Add Session Plan.<br>3. Assign Trainer (if required by plan).<br>4. Complete Sale. | Member Session created. `totalSessions` set correctly. Member entitlement recomputes. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TRN-POS-02` | Redeem Session | Active Member Session exists with `redeemedSessions` < `totalSessions`. | 1. Go to Member Sessions.<br>2. Click Redeem.<br>3. Confirm validity window. | `redeemedSessions` increments by 1. Redemption receipt is generated. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TRN-POS-03` | Assign Workout Chart | Workout Chart exists. Member exists. | 1. Go to Member profile -> Workouts.<br>2. Click Assign.<br>3. Select Chart. | `workoutAssignments` doc is created with snapshot. Chart is now visible on member's profile. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify redemption guards and required assignments.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-TRN-NEG-01` | Sale Without Required Trainer | Session Plan has `assignment: 'required'`. | 1. Add to POS.<br>2. Leave Trainer unassigned.<br>3. Checkout. | Sale fails or is blocked in UI. Fulfillment logic throws error if bypassed. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TRN-NEG-02` | Redeem Exhausted Pack | Member Session `status` is `completed` (fully redeemed). | 1. Go to Member Sessions. | Redeem button is disabled. API rejects redemption attempt. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TRN-NEG-03` | Redeem Paused Session | Member Session is paused. | 1. Attempt to redeem. | UI blocks redemption. API rejects redemption attempt. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify validity-only passes and chron lifecycle.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-TRN-EDGE-01` | Validity-Only Pass | Session Plan `includeSessions: false`. | 1. Sell pass via POS.<br>2. View created Session. | `totalSessions: 0`. Session does not allow redemptions but grants calendar validity. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-TRN-EDGE-02` | Expiry Cron | Member Session `endDate` was yesterday. | 1. Trigger `checkExpiredMemberSessions` cron. | Session `status` becomes `expired`. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Training

When writing the `20_training.spec.js` file, strictly adhere to these module-specific rules:

1. **Redemption Assertions (Pos-02):**
   - After testing the redemption button in the UI, verify both that the UI counter increments AND explicitly query the `redemptions` subcollection via Admin SDK to ensure the receipt was written successfully.
2. **Entitlement State Changes (Pos-01):**
   - Selling a session can alter the `status` of a member from `inactive` to `active` (depending on the tenant `salesSettings`). Assert that the global member document updates correctly after the sale finishes.
3. **Cron Simulation (Edge-02):**
   - Similar to Facilities, mock the `endDate` on the `member-sessions` document directly, invoke the cron via HTTP POST, and assert the status transitions from `active` to `expired`.
