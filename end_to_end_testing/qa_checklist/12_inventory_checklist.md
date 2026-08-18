# 12 — Inventory Manual & Automation QA Checklist

This checklist translates the ScoreFit Inventory business specification (`docs/business-specification/12-inventory.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify stock receipt, sale decrements, and cost recomputations.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INV-POS-01` | Receive Stock (Purchase Receipt) | Variant exists with `trackInventory: true`. | 1. Go to `/products/receive-stock`.<br>2. Select Supplier, Variant.<br>3. Enter quantity (e.g., 10) and unit cost (e.g., 50).<br>4. Submit. | Purchase receipt created (`posted`). Balance `availableQuantity` increases by 10. `averageCost` is updated. Movement (`purchase_receipt`) created. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INV-POS-02` | Sale Decrement | Variant `availableQuantity` > 0. | 1. Sell Variant via POS. | Sale completes. Variant `availableQuantity` decreases by 1. Movement (`sale`) is written. Line cost/profit snapshot taken. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INV-POS-03` | Refund Restock | Completed order containing Variant exists. | 1. Refund the order via POS.<br>2. Ensure `restock` policy is checked. | Variant `availableQuantity` increases by 1. Movement (`return`) is written. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify stock sufficiency guards and authorization.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INV-NEG-01` | Sell Out-of-Stock Item | Variant `trackInventory: true`, `availableQuantity: 0`. | 1. Add to POS cart.<br>2. Complete Sale. | Cloud function aborts with `failed-precondition`. Order fails. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INV-NEG-02` | Delete Inventory Movement | Staff authenticated. | 1. Attempt API DELETE on `inventory-movements` collection. | Firestore rule blocks deletion (`permission-denied`). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify idempotency and untracked items.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INV-EDGE-01` | Untracked Inventory Sale | Variant `trackInventory: false`. | 1. Sell Variant via POS. | Sale completes successfully. No `sale` movement is created. Balance `availableQuantity` does not change. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INV-EDGE-02` | Weighted-Average Cost Math | Variant Qty: 10, Avg Cost: 100. | 1. Receive 10 more at Cost 200. | New Avg Cost is exactly 150. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Inventory

When writing the `12_inventory.spec.js` file, strictly adhere to these module-specific rules:

1. **Test Pre-requisites:**
   - Inventory tests are deeply tied to Module `11` (Products). You must programmatically create a `trackInventory: true` product via the Admin SDK before running POS checkout tests.
2. **Transaction Assertions (Pos-02, Pos-03):**
   - Do not rely solely on the UI for stock balances. After a sale or restock refund, explicitly query the `inventory-movements` collection and assert that the `type: 'sale'` or `type: 'return'` document was created with the correct `orderId` linkage.
3. **Cost Math (Edge-02):**
   - Use the `postPurchaseReceipt` client transaction to mock stock-ins. Assert the mathematical precision of the `averageCost` on the resulting `inventory-balances` doc.
