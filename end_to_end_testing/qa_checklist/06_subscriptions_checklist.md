# 06 — Subscriptions Manual & Automation QA Checklist

This checklist translates the ScoreFit Subscriptions business specification (`docs/business-specification/06-subscriptions.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify subscription creation, queueing (stacking), cron activation, and pause logic.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-SUB-POS-01` | Immediate Active Subscription | Member has no active/paused blockers. | 1. Use POS to sell a 30-day Plan. | Subscription created with `status: active`. `startDate` is today. Member status becomes `active`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-POS-02` | Queue Upcoming Subscription | Member has an active subscription. | 1. Use POS to sell a second Plan. | Subscription created with `status: upcoming`. `startDate` is `activeEnd + 1 day`. `endDate` is `null`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-POS-03` | Pause Active Subscription | Member has an active subscription. | 1. Pause member's subscription for 5 days. | Subscription `status` becomes `paused`. `prePauseEndDate` is stored. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-POS-04` | Reactivate and Extend | Member has a paused subscription. | 1. Wait 2 days (or simulate).<br>2. Reactivate. | Status returns to `active`. `endDate` is extended by exactly 2 days. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-POS-05` | Manual Cancel Subscription | Member has an active subscription. | 1. Open Subscription detail.<br>2. Click Cancel.<br>3. Confirm. | Status becomes `cancelled`. Member status updates immediately based on remaining entitlements. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Validate queue guards, invalid transitions, and authorization.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-SUB-NEG-01` | Unauthorized Pause Edit | Authenticated client. | 1. Attempt API PATCH to modify `pauseMaxDays` or `pauseStatus`. | Firestore rules deny the request (`isClientPauseFieldUpdate`). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-NEG-02` | Queue Guard Overlap | Member has queued sub starting Oct 10. | 1. Use internal API to force-create another upcoming sub starting Oct 5. | Cloud function guard (`onSubscriptionQueueGuard` or `subscriptionQueueValidation`) rejects or auto-cancels. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-NEG-03` | Inconsistent Date Guard | Active subscription. | 1. Use Admin SDK to set `endDate` to yesterday but keep `status: active`. | Trigger `onSubscriptionStatusDateGuard` auto-cancels the sub. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify cron job behaviors and complex queue blockers.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-SUB-EDGE-01` | Daily Expiry Cron | Member has an active sub ending yesterday. | 1. Trigger `checkExpiredSubscriptions` via HTTP. | Sub becomes `expired`. Member status recomputed. Push notification sent. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-EDGE-02` | Upcoming Activation Cron | Member's active sub just expired. Has an `upcoming` sub. | 1. Trigger `checkExpiredSubscriptions` via HTTP. | Upcoming sub becomes `active`. `endDate` computed correctly based on plan duration. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-EDGE-03` | Effective End Queueing | Member is `paused`. | 1. Use POS to sell a new Plan. | Upcoming sub is queued based on the `prePauseEndDate`, ignoring the pause extension until reactivated. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-SUB-EDGE-04` | Multi-line Cart Queueing | Member has no subs. | 1. POS cart contains TWO 30-day Plans.<br>2. Checkout. | Sub 1 is `active` (Day 1-30). Sub 2 is `upcoming` (starts Day 31). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Subscriptions

When writing the `06_subscriptions.spec.js` file, strictly adhere to these module-specific rules:

1. **Transaction Heavy:** 
   - Subscriptions are created by POS (module `07`). Your tests must simulate a checkout via `completeSale` API or UI to generate the initial subscription state. Do NOT use `subscriptionsApi.create` as it bypasses the order linkage.
2. **Cron Simulation (Edge-01, Edge-02):**
   - Use the Firebase Admin SDK to fast-forward the `endDate` of an active subscription to yesterday, then explicitly invoke the HTTP trigger for `checkExpiredSubscriptions`. Wait 3 seconds, then assert the database state has changed to `expired`.
3. **Guard Testing (Neg-03):**
   - For `onSubscriptionStatusDateGuard`, purposefully bypass client rules using `getFirestore()` in Admin SDK. Write an invalid state (`active` with an old `endDate`). Wait for the Firestore trigger to fire, then assert it was flipped to `cancelled`.
4. **Pause Math:**
   - Similar to Members, use Playwright's clock manipulation to test pause extensions if doing end-to-end UI tests, or test the underlying callables via API.
