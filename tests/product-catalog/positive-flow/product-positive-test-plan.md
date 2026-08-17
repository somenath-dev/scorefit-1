# ScoreFit Product Catalog Positive Flow E2E Test Plan

## 1. Objectives
Validate the primary user workflows for the ScoreFit Product Catalog interface, ensuring:
- Products can be reliably created, read, updated, and deleted (CRUD).
- Inventory levels can be adjusted properly.
- The UI accurately reflects database changes immediately after successful actions.

---

## 2. Scope
This test plan covers E2E UI automation on the product management portal (`https://scorefit-dev.web.app/products/catalog`). It focuses strictly on the happy path execution.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-POS-PRODUCT-01** | Create New Product | Fill the Add Product form with valid data and save. | Product is created and appears in the data grid. |
| **TC-POS-PRODUCT-02** | Edit Product Details | Modify the price and category of an existing product. | Changes are saved and reflected on the UI. |
| **TC-POS-PRODUCT-03** | Manage Inventory | Add stock to an existing product via the inventory modal. | Stock count increases accurately. |
| **TC-POS-PRODUCT-04** | Delete Product | Delete the previously created test product. | Product is removed from the catalog. |

---

## 4. Test Configuration & Environment
- **Target URL**: `https://scorefit-dev.web.app/products/catalog`
- **Automation Framework**: Playwright JS
- **Config file**: `tests/product-catalog/positive-flow/product-positive-config.js` (To be created)
- **Credential Role**: Administrator

---

## 5. Execution Instructions
Once implemented, run from the root directory:
```bash
npx playwright test tests/product-catalog/positive-flow/product-positive.spec.js
```
