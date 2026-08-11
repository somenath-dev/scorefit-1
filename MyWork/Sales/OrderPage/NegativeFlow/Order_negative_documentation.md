# ScoreFit Live Order Page Negative Flow Documentation

This document outlines all possible end-to-end (E2E) negative flow scenarios, validation rules, and error-handling mechanisms for the POS Checkout and Order Management systems. 

These scenarios verify the resilience, security, and financial integrity of the checkout flow, preventing fraudulent, erroneous, or invalid orders from being processed.

---

## 📋 Negative & Validation Flow Scenarios

### 1. TC-NEG-ORDER-01: Discount Exceeds Subtotal (Financial Validation)
- **Objective**: Verify that the system blocks checkout when the discount amount is greater than the cart subtotal.
- **Workflow / Steps**:
  1. Add an active plan (e.g. **Unisex Gym Plan** at ₹5,432) to the POS cart.
  2. Apply a discount value (e.g., ₹6,000) that exceeds the subtotal of the items in the cart.
  3. Attempt to proceed to checkout/complete the sale.
- **Expected Client-Side Behavior**: UI disables the checkout button or displays a warning message: `"Discount cannot exceed subtotal"`.
- **Expected Server-Side Behavior**: The server-side validation helper `validateSaleFinancials` throws a `failed-precondition` exception if a client bypasses UI rules.

### 2. TC-NEG-ORDER-02: Overpayment Validation (Amount Paid > Total Payable)
- **Objective**: Ensure a user cannot enter a payment amount that exceeds the remaining balance or total order price during checkout.
- **Workflow / Steps**:
  1. Add a catalog plan (₹5,432) to the cart.
  2. Select payment mode **Partial**.
  3. Input an amount higher than the total price (e.g., ₹6,000) in the payment input field.
  4. Attempt to submit.
- **Expected Client-Side Behavior**: Input field shows a validation error or resets/caps the maximum allowed value to the total payable amount.
- **Expected Server-Side Behavior**: Cloud function `completeSale` rejects the payload via `validateSaleFinancials`: `"Payment amount cannot exceed total payable amount"`.

### 3. TC-NEG-ORDER-03: Price Override without Required Reason
- **Objective**: Prevent arbitrary pricing overrides by staff without auditing reasons.
- **Workflow / Steps**:
  1. Add a plan to the cart.
  2. Perform a unit price override (e.g., changing ₹5,432 to ₹4,000).
  3. Leave the **Override Reason** field empty.
  4. Attempt to complete checkout.
- **Expected Client-Side Behavior**: UI flags the reason field as required and blocks checkout.
- **Expected Server-Side Behavior**: `lineResolver` or checkout logic returns a validation error: `"Override reason is required when unit price is modified"`.

### 4. TC-NEG-ORDER-04: Selling Inactive or Unavailable Catalog Item
- **Objective**: Prevent selling of items that have been disabled, archived, or deleted in the backend database.
- **Workflow / Steps**:
  1. Open POS for a member.
  2. Simulating a race condition (or using stale cached data), select a membership/session plan that has been marked `inactive` or disabled in the plans catalog.
  3. Attempt to complete the checkout.
- **Expected Behavior**: The server-side `lineResolver` fails to resolve the item or flags it as inactive, rejecting the transaction with a line resolution error: `"Catalog item is inactive or unavailable"`.

### 5. TC-NEG-ORDER-05: Missing Trainer Assignment for Service/Session Plan
- **Objective**: Enforce trainer assignments at checkout when session plan configuration requires it.
- **Workflow / Steps**:
  1. Add a Service/Session Plan with `assignment: required` constraint to the cart.
  2. Bypass selecting a trainer in the UI.
  3. Try to complete the sale.
- **Expected Behavior**: The UI blocks the sale, prompting trainer selection. Server-side `assertSaleLinePolicy` / fulfillment engine throws a validation exception, rolling back the transaction.

### 6. TC-NEG-ORDER-06: Direct Cancellation of Paid/Partially Paid Order
- **Objective**: Protect financial audits by preventing direct cancellation of orders that have captured revenue.
- **Workflow / Steps**:
  1. Navigate to `/orders`.
  2. Locate an order that is in `paid` or `partially_paid` status.
  3. Attempt to cancel the order.
- **Expected Behavior**: UI hides the "Cancel Order" action button (only displaying it for `unpaid` orders). If triggered programmatically, the `cancelOrder` Cloud Function rejects the operation: `"Paid or partially paid orders cannot be cancelled directly. Please refund payments first."`

### 7. TC-NEG-ORDER-07: Voiding Invoice with Registered Payments
- **Objective**: Ensure invoices tied to successful transactions cannot be voided.
- **Workflow / Steps**:
  1. Locate an invoice linked to an active order with completed payments.
  2. Attempt to trigger the `voidInvoice` function.
- **Expected Behavior**: Operation is blocked. Invoices with registered payments must first have their payments fully refunded or unlinked before voiding is allowed.

---

## ⚙️ Security & RBAC Constraints

Any checkout or order operation must respect the following security validation checks:
- **`payments:create` Permission**: Attempting a POS checkout using an account without `payments:create` privileges results in a `403 Forbidden` response.
- **Cross-Tenant Isolation**: Attempting to complete a sale or fetch an order belonging to a different tenant/workspace returns `403 Forbidden` or `404 Not Found`.

---

## 🛠️ References & Configuration

- Configuration Details: [Order_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/OrderPage/PositiveFlow/Order_config.js)
- Happy Path Scenario Reference: [Order_positive_documentation.md](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/OrderPage/PositiveFlow/Order_positive_documentation.md)
