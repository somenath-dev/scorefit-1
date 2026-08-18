# 15 — Reports Manual & Automation QA Checklist

This checklist translates the ScoreFit Reports business specification (`docs/business-specification/15-reports.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify dashboard KPIs and client-side aggregation metrics.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-REP-POS-01` | Dashboard Load | User has `reports:read`. Existing orders/payments present. | 1. Go to `/` (Dashboard). | Page loads. Revenue MTD, Pending Dues, and Income Breakdown widgets render without errors. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-REP-POS-02` | Revenue Matrix | Open orders exist with varying ages. | 1. Go to `/reports/revenue`. | Outstanding balances are bucketed correctly into Current, Overdue, Critical, and Bad Debt based on days since order creation. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-REP-POS-03` | ARPU Calculation | Active members exist. Payments exist in last 30 days. | 1. Go to `/reports/revenue`.<br>2. Open Member Value tab. | ARPU metric equals exactly (Last 30 days Revenue / Active Members count). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-REP-POS-04` | Snoozer List | Active member exists with `lastVisitedAt` > 7 days. | 1. Go to `/reports/attendance`. | Member appears in the Snoozer list with appropriate risk band (Low/Med/High). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-REP-POS-05` | Product Reports | Enterprise Tier. Product Sales exist. | 1. Go to `/products/reports`. | COGS, Gross Profit, and Margins compute accurately from order line snapshots. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify tier gating and dummy navigation.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-REP-NEG-01` | Tier Gating Enforcement | Tenant is on Free/Basic tier. | 1. Go to `/reports/revenue`. | UI blocks access with `UpgradePrompt`. No data is loaded. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-REP-NEG-02` | Missing Underlying Perms | Staff lacks `orders:read`. | 1. Go to `/reports/revenue`. | Report handles permission-denied gracefully (shows 0s or empty states, does not crash). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify net payment calculation and hardcoded constants.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-REP-EDGE-01` | Refunded Payment Handling | A payment of 1000 was made and refunded today. | 1. Go to Payment Methods tab in Revenue report. | Net payment logic subtracts the refund. The total revenue for that method correctly ignores the refunded amount. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-REP-EDGE-02` | Hardcoded CAC | Active members exist. | 1. Go to Member Value tab. | Customer Acquisition Cost (CAC) reads precisely `₹1200` (static value). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Reports

When writing the `15_reports.spec.js` file, strictly adhere to these module-specific rules:

1. **Client-side Computation Assertion:**
   - Because there is no `/reports` Firestore collection, your tests must seed specific `orders` and `payments` via Admin SDK, then navigate to the UI and parse the DOM to ensure the client-side aggregation (like ARPU or Outstanding Buckets) did the math correctly.
2. **Tier Gating:**
   - Execute the gating test (`Neg-01`) by setting the Tenant `workspacePlan` to Basic, navigating, and asserting the upgrade prompt is visible.
3. **No Direct Exports:**
   - There is no export functionality on the Report pages themselves. Do not attempt to test CSV exports here; test them on the raw data pages (Members/Orders/etc).
