# 08 — Payments Manual & Automation QA Checklist

This checklist translates the ScoreFit Payments business specification (`docs/business-specification/08-payments.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify payment recording, balance reduction, and refunds.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-PAY-POS-01` | Record Follow-up Payment | Order exists. `paymentStatus` is `unpaid` or `partially_paid`. Balance is > 0. | 1. Open Make Payment dialog for the order.<br>2. Enter full remaining amount.<br>3. Select Method (e.g., UPI).<br>4. Submit. | Payment doc created. Invoice `amountDue` becomes 0. Order `paymentStatus` becomes `paid`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-PAY-POS-02` | Issue Partial Refund | Order is `paid` (e.g., 1000). | 1. Open Refund dialog.<br>2. Enter amount to refund (e.g., 200).<br>3. Uncheck "Cancel Entitlements".<br>4. Submit. | Refund doc (`REF...`) created. Invoice `amountPaid` drops to 800. Invoice status becomes `partially_paid`. Entitlements remain active. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-PAY-POS-03` | Issue Full Refund | Order is `paid`. | 1. Open Refund dialog.<br>2. Enter full amount.<br>3. Check "Cancel Entitlements".<br>4. Submit. | Order/Invoice become `refunded`. Connected entitlements (e.g., subscription) are cancelled. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify authorization, overpayment blocks, and void behavior.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-PAY-NEG-01` | Client Side Payment Write | Authenticated user context. | 1. Attempt API POST directly to `/payments` collection. | Firestore rules reject. Write fails (`permission-denied`). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-PAY-NEG-02` | Overpayment Attempt | Order `amountDue` is 500. | 1. Open Make Payment dialog.<br>2. Enter 600.<br>3. Submit. | Validation rejects overpayment. Payment transaction fails. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-PAY-NEG-03` | Payment on Voided Invoice | Invoice status is `voided`. | 1. Use API to trigger `recordSalePayment` against the voided invoice. | Transaction aborts. Returns `failed-precondition`. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify idempotency and cron-driven notifications.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-PAY-EDGE-01` | Idempotent Payment Replay | Open payment dialog. | 1. Trigger `recordSalePayment` via API.<br>2. Repeat the identical call with the same idempotency key. | Second call returns success but does not create a duplicate payment or double-reduce the invoice balance. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-PAY-EDGE-02` | Overdue Notification Cron | Order is `partially_paid`. Invoice is past its implicit due date. | 1. Trigger `checkPendingPayments` cron HTTP endpoint. | `PAYMENT_OVERDUE` push notification generated for the member. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Payments

When writing the `08_payments.spec.js` file, strictly adhere to these module-specific rules:

1. **Test Sequencing:**
   - Payments rely entirely on existing Orders/Invoices. Your test setup (`beforeEach`) must first use `completeSale` (with "Bill Later" or partial payment) to generate the target invoice, then perform the payment actions.
2. **Refund Entitlement Assertion (Pos-02 vs Pos-03):**
   - For `TC-PAY-POS-03`, you MUST verify that the underlying Subscription (or MemberSession) changed to `cancelled`. This asserts the `markFulfillmentRefunded` flag logic works correctly during the refund transaction.
3. **Idempotency (Edge-01):**
   - Do this at the API level. Extract the payload and key from a UI payment attempt, then hit the Firebase function again. Assert that `payments` collection count for that `orderId` does not increment.
