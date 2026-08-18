# 07 — Sales & Orders (POS) Manual & Automation QA Checklist

This checklist translates the ScoreFit Sales & Orders business specification (`docs/business-specification/07-sales.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify checkout flows, pricing, discount, payment recording, and fulfillment.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-POS-POS-01` | Full Payment Checkout | Member exists. Active Plan exists. | 1. Open POS for Member.<br>2. Add Plan.<br>3. Select "Pay in Full" (Cash).<br>4. Submit. | Order is `completed` & `paid`. Invoice generated. Subscription created. Receipt displays. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-POS-02` | Unpaid Checkout (Bill Later) | Member exists. Active Service exists. | 1. Open POS for Member.<br>2. Add Service.<br>3. Select "Bill Later".<br>4. Submit. | Order is `completed` & `uninvoiced`. No payment recorded. Member-Session created. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-POS-03` | Partial Payment Checkout | Member exists. Fee exists. | 1. Open POS.<br>2. Add Fee (e.g. 1000).<br>3. Select Partial Payment, enter 400.<br>4. Submit. | Order is `partially_paid`. Invoice balance is 600. Payment of 400 recorded. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-POS-04` | Apply Discount | Plan costs 1000. | 1. Open POS. Add Plan.<br>2. Apply flat discount of 100.<br>3. Full Payment.<br>4. Submit. | Payable is 900. Order `discount` = 100. Invoice and payment reflect 900. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-POS-05` | Custom Fee (Charge) | POS Open. | 1. Add "Custom Fee".<br>2. Set Name "Towel" and Price 50.<br>3. Submit. | Line resolves with override price. No entitlement generated. Order successful. | `[ ] Pass` `[ ] Fail` | `Pending` |
---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify line resolution rejection, financial validation, and policy blocks.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-POS-NEG-01` | Sell Inactive Catalog Item | A Plan was marked `isActive: false`. | 1. (Via API/UI state bypass) Attempt to check out with the inactive Plan ID. | `completeSale` returns HttpsError from line resolver. Checkout blocked. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-NEG-02` | Overpayment | Cart payable is 1000. | 1. Select partial payment, enter 1500.<br>2. Submit. | Financial validation throws. UI prevents submission. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-NEG-03` | Discount Exceeds Subtotal | Cart subtotal is 500. | 1. Enter discount of 600.<br>2. Submit. | Financial validation throws. UI prevents submission. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-NEG-04` | Session Requires Membership | Tenant flag `accessRequiresMembership` = true. Service `membershipRequirement: required`. Member has NO active subscription. | 1. Try to sell the Service to the member in POS. | UI pre-check (or server guard `assertSaleLinePolicy`) blocks the checkout. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-NEG-05` | Missing Required Trainer | Service `assignment: required`. No default trainer in catalog. | 1. Add Service to cart.<br>2. Do not select a trainer.<br>3. Submit. | Checkout blocked (fulfillment throws or UI validation blocks). | `[ ] Pass` `[ ] Fail` | `Pending` |
---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Test idempotency, complex tax calculations, and reversals.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-POS-EDGE-01` | Idempotent Checkout Replay | Network timeout scenario. | 1. Run `completeSale` via API.<br>2. Run exact same request again with SAME `idempotencyKey`. | 2nd call succeeds immediately returning existing Order ID. No double payment/fulfillment. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-EDGE-02` | GST Tax Inclusive Logic | Tenant has valid GSTIN + tax enabled. | 1. Sell item for 1000.<br>2. Check Order payload. | Order shows `payableTotal = 1000`. Tax breakdown shows base value ~847.46 and GST ~152.54 (assuming 18%). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-EDGE-03` | Cancel Unpaid Order | Unpaid order exists. | 1. Open Order.<br>2. Cancel. | Status: `cancelled`. Entitlements reversed. Invoice voided. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-EDGE-04` | Void Invoice (0 Paid) | Invoice exists with 0 paid. | 1. Open Invoice.<br>2. Void. | Invoice voided. Linked order `paymentStatus` = `voided`. Entitlements reversed. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-POS-EDGE-05` | Refund Paid Order | Paid order exists. | 1. Open Order.<br>2. Refund full amount.<br>3. Check "Reverse Fulfillment". | Payment `refunded`. Order `paymentStatus` = `refunded`. Entitlement (sub) `cancelled`. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Sales & Orders

When writing the `07_sales.spec.js` file, strictly adhere to these module-specific rules:

1. **Page Object Models:** 
   - `NewPosDialog.js` is critical. It must handle all 5 cart tabs, discount inputs, and payment mode selections.
2. **Idempotency Testing (Edge-01):**
   - This must be an API-level test. Capture the payload from a successful `completeSale` request, extract the `idempotencyKey`, and `fetch` it again manually. Assert that the second response returns `200` but the database order count did not increase.
3. **Cart Isolation:**
   - Tests `Pos-01`, `Pos-02`, and `Pos-03` must use isolated mock members to ensure the order history and entitlement outputs do not collide.
4. **Validating Reversals:**
   - For Cancel/Void/Refund (Edge-03, 04, 05), after triggering the action, the test must explicitly query the derived Entitlement collection (e.g. `subscriptions` or `memberSessions`) to assert their `status` successfully changed to `cancelled`.
