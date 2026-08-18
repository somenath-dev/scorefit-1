# 14 — Marketing Manual & Automation QA Checklist

This checklist translates the ScoreFit Marketing business specification (`docs/business-specification/14-marketing.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify offer publishing, public offer views, and QR lead acquisition.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-MKT-POS-01` | Publish Offer | Tenant is on Growth+ tier. Plan exists. | 1. Go to `/offers`.<br>2. Create Offer.<br>3. Add Plan item.<br>4. Click Publish. | Offer status changes to `public`. Share Dialog appears with Link/QR. Push notification `OFFER_PUBLISHED` dispatched to members. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MKT-POS-02` | View Public Offer | Offer is `public`. | 1. Navigate to the generated public offer URL as an unauthenticated user. | Page renders the offer details, pricing (based on discount percentage), and gym details correctly. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MKT-POS-03` | QR Lead Acquisition | Tenant active. QR code / URL available. | 1. Scan/navigate to `fitzo://join` deep link logic (`PublicCheckinPage` or test endpoint). | Lead document created with source `member_app_qr`. Staff push notification `LEAD_HOT_ASSIGNED` dispatched. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MKT-POS-04` | Lead Outreach (WhatsApp) | Lead exists. | 1. Go to `/leads`.<br>2. Click WhatsApp icon on Lead row. | External WhatsApp link (`wa.me`) opens. System logs a follow-up activity (`type: 'whatsapp'`) for the lead. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify dummy modules and empty offer publishing blocks.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-MKT-NEG-01` | Publish Empty Offer | New Draft Offer. | 1. Do not add any Plan/Session-Plan items.<br>2. Attempt to Publish. | Publish button disabled, or form validation rejects. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MKT-NEG-02` | Dummy Marketing Routes | Admin logged in. | 1. Manually navigate to `/campaigns` or `/sms`. | Router rejects/redirects or shows 404 (feature is dummy). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MKT-NEG-03` | Unauthorized Public View | Offer is `draft` or `expired`. | 1. Navigate to the offer URL unauthenticated. | Firestore rules deny read. Page shows Not Found or Error. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify price calculation and community message behavior.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-MKT-EDGE-01` | Offer Price Rounding | Plan price is 999. Discount is 15%. | 1. View Offer item calculation. | Displayed price is exactly `849` (rounded from 849.15). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MKT-EDGE-02` | Community Message (Infra) | Authenticated Member App User context. | 1. Trigger `sendCommunityMessage` API payload with `senderType: 'gym'`. | Firestore rules deny request. Member can only send `senderType: 'member'`. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Marketing

When writing the `14_marketing.spec.js` file, strictly adhere to these module-specific rules:

1. **Routing Assertions (Neg-02):**
   - Ensure you assert that trying to access `/campaigns` and `/sms` correctly fail to route, proving the feature is properly configured as `dummy` and excluded from the router.
2. **Public View Testing (Pos-02):**
   - Use a separate, completely clean Playwright `BrowserContext` (no auth state) to test `TC-MKT-POS-02`. Navigate to the public URL created by an authenticated context and assert the elements load.
3. **Trigger Validation:**
   - Wait for and assert that the Cloud Function trigger `onOfferWritten` successfully creates the internal push notification document when publishing an offer.
