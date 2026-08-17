# ScoreFit Product Catalog Positive Flow E2E Documentation

This documentation covers the happy path and primary user flows for the Product Catalog module (`https://scorefit-dev.web.app/products/catalog`).

## Overview
These scenarios verify the core functionality of creating, updating, managing inventory, and deleting physical products within the ScoreFit system.

---

## Automated Test Scenarios

### 1. TC-POS-PRODUCT-01: Create New Product
- **Objective**: Ensure a user can successfully create a new product and see it listed in the catalog.
- **Pre-condition**: Logged in as Administrator.
- **Action**: 
  - Navigate to `/products/catalog`.
  - Click "Add Product".
  - Fill in all required fields (Name, Category, Price, Initial Stock, Description).
  - Click "Save".
- **Expected Client-Side Behavior**: The product is created successfully, a success toast appears, and the new product is visible in the catalog grid.

### 2. TC-POS-PRODUCT-02: Edit Existing Product
- **Objective**: Verify that an existing product's details (like price or name) can be updated successfully.
- **Pre-condition**: Logged in as Administrator; at least one product exists.
- **Action**:
  - Navigate to `/products/catalog`.
  - Locate a product and click "Edit".
  - Change the price and category.
  - Click "Save".
- **Expected Client-Side Behavior**: The update succeeds, a success toast is shown, and the catalog grid reflects the new price and category.

### 3. TC-POS-PRODUCT-03: Add Inventory/Stock
- **Objective**: Ensure the stock management system works by adding inventory to an existing product.
- **Pre-condition**: Logged in as Administrator.
- **Action**:
  - Navigate to `/products/catalog`.
  - Locate a product and click "Add Stock" or the equivalent stock management button.
  - Enter an amount to add to the inventory (e.g., +50).
  - Confirm the addition.
- **Expected Client-Side Behavior**: The stock count increases by the specified amount, reflecting correctly in the catalog immediately.

### 4. TC-POS-PRODUCT-04: Delete/Archive Product
- **Objective**: Verify that a product can be safely deleted or archived from the system.
- **Pre-condition**: Logged in as Administrator.
- **Action**:
  - Navigate to `/products/catalog`.
  - Locate the test product created in TC-POS-PRODUCT-01.
  - Click "Delete" or "Archive".
  - Confirm the destructive action in the modal.
- **Expected Client-Side Behavior**: The product is removed from the active catalog grid, and a success notification is displayed.

---

## Execution Command

When the positive test script is implemented, run it from the project root using:
```bash
npx playwright test tests/product-catalog/positive-flow/product-positive.spec.js
```
