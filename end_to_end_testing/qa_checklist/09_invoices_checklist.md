# 09 — Invoices Manual & Automation QA Checklist

This checklist translates the ScoreFit Invoices business specification (`docs/business-specification/09-invoices.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify statutory numbering, tax generation, and receipt viewing.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INV-POS-01` | GST Tax Invoice Generation | Tenant has valid GSTIN and `taxInvoicingEnabled: true`. | 1. Run checkout via POS. | Generated invoice includes `taxTotals`, `cgstAmount`/`sgstAmount` (or `igst`), and `invoiceNumber`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INV-POS-02` | Draft / Bill Later | POS Cart populated. | 1. Select "Bill Later" (Draft) in checkout. | Order completed. No `invoiceNumber` or `serialSequence` is generated. Status is `draft` (or no invoice document exists initially). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INV-POS-03` | View / Print Receipt | Completed Order exists. | 1. Open Order details.<br>2. Click Print Receipt. | Print preview opens containing Order lines, Totals, and Tax breakdown. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify authorization blocks and voiding guards.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INV-NEG-01` | Void Invoice with Payments | Invoice status is `partially_paid` or `paid`. | 1. Open Invoice/Order.<br>2. Attempt to Void. | UI blocks action. API returns `failed-precondition` (amount paid > 0). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INV-NEG-02` | Client Direct Write | Authenticated user. | 1. Attempt API POST/PATCH to `/invoices` collection. | Firestore rules reject. Write fails (`permission-denied`). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify FY token boundaries and counter contention.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INV-EDGE-01` | FY Token Boundary (Mar vs Apr) | System date is mocked. | 1. Mock date to March 31, 2024. Run POS.<br>2. Mock date to April 1, 2024. Run POS. | March invoice number contains `23`. April invoice number contains `24`. Counters reset/use different documents. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INV-EDGE-02` | Inter-State GST Logic | Seller state code != Buyer state code. | 1. Configure member profile with a different state than the gym.<br>2. Run POS checkout. | `taxTotals` computes `igstAmount` instead of `cgst`/`sgst`. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Invoices

When writing the `09_invoices.spec.js` file, strictly adhere to these module-specific rules:

1. **GST Validation (Pos-01, Edge-02):**
   - You must manipulate the Tenant document prior to the test to set a valid GSTIN string and `taxInvoicingEnabled: true`. After the checkout test completes, explicitly assert the Invoice document's `taxTotals` object is populated.
2. **Time Mocking for FY (Edge-01):**
   - Use Firebase Admin SDK (not just Playwright client clock) to test the `invoiceYearTokenFromDate` server-side logic. You might need to trigger a custom test endpoint, or alter the `businessToday` logic if exposed, to prove the FY rollover works.
3. **No Direct Creation:**
   - Invoices are entirely a side-effect of `07` (Sales). Do not attempt to use an `invoicesApi.create()` function.
4. **Void Guard (Neg-01):**
   - First complete a sale with full payment. Then use the API to target the `voidInvoice` Cloud Function callable. Assert it throws an error.
