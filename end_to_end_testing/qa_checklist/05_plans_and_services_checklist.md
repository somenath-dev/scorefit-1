# 05 — Plans & Services Manual & Automation QA Checklist

This checklist translates the ScoreFit Plans & Services business specification (`docs/business-specification/05-plans-and-services.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify the creation of sellable catalogs: Plans, Services, Fees, and Offers.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-CAT-POS-01` | Create Membership Plan | User has `plans:create`. Plan count < tier limit. | 1. Go to `/plans`<br>2. Add Plan (name, duration, price)<br>3. Submit | Plan is created and `isActive: true`. Appears in catalog list. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-POS-02` | Create Session Plan (Service) | User has `session-plans:write`. | 1. Go to `/session-plans`<br>2. Add Service (name, price, validity, check `includeSessions`, set count)<br>3. Submit | Service is created. Configured for `session_pack` delivery. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-POS-03` | Create Validity-Only Service | User has `session-plans:write`. | 1. Add Service<br>2. Uncheck `includeSessions`<br>3. Submit | Service created with `0` sessions. Delivery type is `unlimited`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-POS-04` | Publish an Offer | User has `offers:write`. At least 1 Plan exists. | 1. Go to `/offers`<br>2. Create Offer, add a Plan, set 10% discount.<br>3. Click Publish | Status becomes `public`. Notification pushed. Public QR/URL generated. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-POS-05` | Create Fee (Charge) | User has `fees:write`. | 1. Go to `/fees`<br>2. Add Fee (name, amount)<br>3. Submit | Fee is created and available for POS. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify validation rules, tier limits, and un-publishable states.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-CAT-NEG-01` | Plan Tier Limit Reached | Tenant is on `free` tier (limit 3 plans). 3 plans exist. | 1. Go to `/plans`<br>2. Attempt to create a 4th plan. | UI blocks creation and prompts for upgrade. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-NEG-02` | Publish Offer without Items | On Offer creation screen. | 1. Create an offer.<br>2. Do not add any plans or services to it.<br>3. Attempt to Publish. | Publish button disabled or throws validation error. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-NEG-03` | View Public Offer Unauthenticated | Offer exists but status is `draft`. | 1. Open the public offer URL in an Incognito window. | Firestore rules reject read. Page shows Not Found or Error. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-NEG-04` | Missing Trainer at Sale | Service has `assignment: required` but no default catalog trainer. | 1. (Simulated POS Checkout) Attempt to fulfill without assigning trainer. | Fulfillment throws validation error. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify pricing calculations and snapshot immutability concepts.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-CAT-EDGE-01` | Offer Pricing Math | Plan costs 1000. | 1. Create Offer with 15% discount.<br>2. Add Plan. | Computed `offerPrice` perfectly rounds to 850. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-EDGE-02` | Non-Retroactive Catalog Edits | Offer exists with Plan snapshot. | 1. Edit the base Plan's price from 1000 to 2000.<br>2. View the existing Offer. | Offer snapshot remains unchanged (still based on 1000). Existing items are unaffected. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-CAT-EDGE-03` | Offer Expiry UI Only | Offer `validTill` date is yesterday. | 1. View the Offer list. | UI renders an "Expired" chip based on date comparison, but DB `status` remains `public`. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Plans & Services

When writing the `05_plans_and_services.spec.js` file, strictly adhere to these module-specific rules:

1. **Page Object Models:** 
   - Create `PlansPage.js`, `SessionPlansPage.js`, `OffersPage.js`, and `FeesPage.js`.
2. **Public Route Testing (Pos-04, Neg-03):**
   - Playwright must spin up a completely new, unauthenticated `browserContext` to visit `/p/:tenantId/offers/:offerId`. Assert that it is readable when `public` and throws a permission error when `draft`.
3. **Offer Math Assertions (Edge-01):**
   - Assert the UI calculates the correct value before saving. Check the specific DOM element rendering the computed `offerPrice`.
4. **Limits & Rules (Neg-01, Neg-03):**
   - For `TC-CAT-NEG-03`, there is a known Firestore rules bug mapping `sessionPlans` vs `session-plans` documented in the BA spec. Ensure your Playwright test asserts the *actual* system behavior (even if it's currently a bug) and add a `test.fixme()` or comment linking to the BA spec.
