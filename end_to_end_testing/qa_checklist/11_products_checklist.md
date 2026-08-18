# 11 — Products Manual & Automation QA Checklist

This checklist translates the ScoreFit Products business specification (`docs/business-specification/11-products.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify catalog creation and denormalization.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-PROD-POS-01` | Create Product Catalog | User has `products:write` and Enterprise tier. | 1. Go to `/products/catalog`.<br>2. Add Product (Name, Category, Price, SKU).<br>3. Submit. | Product created. `Default` variant created. Initial inventory balance created. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-PROD-POS-02` | Product Edit Denormalization | Product exists. | 1. Edit Product Name.<br>2. Save. | Variant doc `productName` is updated via denormalization sync. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-PROD-POS-03` | Sellable Variant Exposure | Product exists. | 1. Open POS `PosProductsTab`. | The created product's default variant appears with correct price and image. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify tier gating and required fields.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-PROD-NEG-01` | Tier Gating Enforcement | Tenant is on `basic` tier (no Enterprise product module). | 1. Navigate to `/products`. | UI shows `WorkspaceGate` upgrade prompt. Products API rejects reads/writes if attempted. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-PROD-NEG-02` | Missing Price / SKU | Product create form. | 1. Omit price.<br>2. Submit. | Zod validation blocks form submission. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify hard deletes.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-PROD-EDGE-01` | Hard Delete Product | Product exists. | 1. Click Delete.<br>2. Confirm. | Toast says "archived", but doc is physically deleted from Firestore. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Products

When writing the `11_products.spec.js` file, strictly adhere to these module-specific rules:

1. **Tier Setup:**
   - Products require the Enterprise tier. Ensure the test tenant has the correct `workspacePlan` set via Admin SDK before running `Pos-01`.
2. **Denormalization Assertion (Pos-02):**
   - After updating the Product, query the `product-variants` collection directly to ensure the Cloud Function / Client sync successfully copied the new `productName` down to the variant doc.
