# ScoreFit Live Order Page Positive Flow Documentation

This document outlines the Playwright end-to-end (E2E) automation test script defined in [Order_positive.spec.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/OrderPage/PositiveFlow/Order_positive.spec.js).

## Overview
The script automates the positive path of selling a membership plan to an inactive member, processing a partial payment, and verifying the resulting financial details (paid and due amounts) on the orders page.

### Flow Highlights
1. **User Sign In**: Log in using the credentials defined in [Order_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/OrderPage/PositiveFlow/Order_config.js).
2. **Select Active Plan**: Navigate to `/plans` and verify that the target active plan (e.g., **Unisex Gym Plan** at ₹5,432) is available.
3. **Select Inactive Member**: Navigate to `/members`, filter by **Inactive** status, and pick the first inactive member.
4. **Sell Plan (Partial Payment)**:
   - Click the **Sell** button in the member's row.
   - Select the target membership plan card.
   - Click **Add Subscription to Cart**.
   - Change the payment type from **Full Paid** to **Partial**.
   - Fill in a partial paid amount (e.g. ₹3,000).
   - Complete the sale transaction.
5. **Verify Order details**:
   - Navigate to `/orders`.
   - Verify the top order row belongs to the target customer and shows `partially_paid`.
   - Click the row to open details and verify the Paid Amount (₹3,000) and Due Amount (₹2,432) match the transaction values.

---

## Configuration
The test uses endpoints and credentials defined in [Order_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/OrderPage/PositiveFlow/Order_config.js).

---

## Execution Command

To execute this test case from the project root:

```bash
npx playwright test MyWork/OrderPage/PositiveFlow/Order_positive.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/OrderPage/PositiveFlow/Order_positive.spec.js --ui
```
