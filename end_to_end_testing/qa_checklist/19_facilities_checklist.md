# 19 — Facilities Manual & Automation QA Checklist

This checklist translates the ScoreFit Facilities business specification (`docs/business-specification/19-facilities.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify facility asset creation, POS plan sale, and staff assignment.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FAC-POS-01` | Create Facility Asset | Staff has `facilities` write perms. | 1. Go to `/facilities`.<br>2. Add Facility.<br>3. Select Type (e.g., Locker), Code, and Capacity.<br>4. Save. | Facility asset created with `status: active` and correct occupancy tracking. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-FAC-POS-02` | Sell Facility Plan (POS) | Facility Plan exists (`isActive: true`). | 1. Go to POS.<br>2. Add Facility Plan to cart.<br>3. Select Member.<br>4. Complete Sale. | Order completes. A `facility-booking` document is created with a `window` based on the plan's validity days. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-FAC-POS-03` | Assign Physical Unit | Facility Booking exists with no assigned unit. | 1. Go to `/facility-bookings`.<br>2. Edit Booking.<br>3. Select available physical Facility asset.<br>4. Save. | `assignedUnitId` updated. Asset's occupancy decrements/reserves accurately. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify limits and availability blocking.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FAC-NEG-01` | Booking Unavailable Asset | Facility asset is at max capacity. | 1. Attempt to assign the asset to a new Booking. | UI blocks selection. Server rejects assignment due to capacity limits. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-FAC-NEG-02` | Cart Concurrency Limit | Add to Cart. | 1. Add 2 Lockers to the POS cart for the same member. | POS UI blocks the second addition (`cartConcurrencyLimit` enforced). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify pause behavior and daily expiry.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-FAC-EDGE-01` | Pause Facility Booking | Booking is active. | 1. Pause the Member's items. | `facility-bookings/{id}` status changes to paused. Pause fields added. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-FAC-EDGE-02` | Expiry Cron Run | Booking `endDate` is yesterday. | 1. Trigger `checkExpiredFacilityReservations` cron. | Booking expires. Occupancy on the physical unit is released. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Facilities

When writing the `19_facilities.spec.js` file, strictly adhere to these module-specific rules:

1. **Pre-requisite Setup (Pos-02):**
   - You must use the Admin SDK to create a physical Facility and a sellable Facility-Plan before initiating the POS sale in Playwright.
2. **Occupancy Assertions (Pos-03, Edge-02):**
   - After assigning a unit or triggering the expiry cron, query the raw `facilities/{id}` document to ensure the internal `occupancy` counts mathematically align with the bookings.
3. **Cron Simulation:**
   - Execute an HTTP POST to the local firebase functions emulator to trigger the daily cron, after mocking the date on the booking document.
