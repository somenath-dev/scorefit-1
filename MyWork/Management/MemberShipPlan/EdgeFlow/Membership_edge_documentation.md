# ScoreFit Live Membership Plan Edge Flow Documentation

This document outlines the design and test cases for edge cases, boundary conditions, and stress inputs when creating **Membership Plans**.

---

## 📋 Scenarios Overview

These scenarios test system behaviors under boundary constraints, extreme values, special character sets, and formatting limits on the Membership Plan Creation form (located at `/plans`).

---

## ⚡ Membership Plan Form Edge Scenarios

These test cases cover boundary and edge-case inputs on the Add Plan dialog form.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-EDGE-MEMBERSHIP-01** | Special Characters & Long Strings in Plan Name | 1. Navigate to `/plans`. <br> 2. Click "Add Plan". <br> 3. Enter a very long plan name containing special characters: `VIP Gold Plan & Cardio - Promo (2026!) @Special$`. <br> 4. Fill valid duration and price. <br> 5. Click "Save". | Plan is successfully saved and the exact name with special characters is verified in the plans list. | **High** |
| **TC-EDGE-MEMBERSHIP-02** | Decimal Value for Price | 1. Navigate to `/plans`. <br> 2. Click "Add Plan". <br> 3. Enter a valid plan name and duration. <br> 4. Enter a decimal price: `1250.75`. <br> 5. Click "Save". | The system saves the plan and displays the decimal pricing correctly in the list. | **Medium** |
| **TC-EDGE-MEMBERSHIP-03** | Minimum Boundary Values (1 Unit) | 1. Navigate to `/plans`. <br> 2. Click "Add Plan". <br> 3. Enter a valid plan name. <br> 4. Enter `1` in "Duration (days)". <br> 5. Enter `1` in "Price". <br> 6. Click "Save". | Plan is successfully saved and listed with 1-day validity and 1 price unit. | **High** |

---

## Execution Command

When edge test scripts are implemented, they can be run using:

```bash
npx playwright test MyWork/MemberShipPlan/EdgeFlow/Membership_edge.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/MemberShipPlan/EdgeFlow/Membership_edge.spec.js --ui
```
