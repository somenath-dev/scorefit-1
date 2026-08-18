# 18 — Integrations Manual & Automation QA Checklist

This checklist translates the ScoreFit Integrations business specification (`docs/business-specification/18-integrations.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify member linking and third-party Firebase integrations.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INT-POS-01` | Member App Linking | Member exists in CRM. | 1. Trigger `linkMemberProfile` callable passing a valid Member ID and App User UID. | Member doc `uid` is set. App user gets access to member routes. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INT-POS-02` | ZKTeco Device Registration | Tenant and branch exist. | 1. Simulate an HTTP `GET /zkteco/:tenantId/:branchId/iclock/cdata` handshake. | Device doc created in `/devices/{serialNumber}` with updated `lastHandshake`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INT-POS-03` | QR Deep Link Navigation | Public QR code rendered. | 1. Scan/open the `fitzo://join` URL in a mobile context. | URL redirects or attempts to open the Fitzo member app cleanly. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify security blocks and dummy integration states.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INT-NEG-01` | Unauthorized Join Request | Unauthenticated User. | 1. Attempt to write to `joinRequests` via standard client API (not callable). | Firestore rules deny the request. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-INT-NEG-02` | Unauthorized Storage Upload | Logged in as User A. | 1. Attempt to upload an image to `/users/{User-B-UID}/`. | Storage rules deny the request based on owner metadata check. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify missing env configurations gracefully failing.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-INT-EDGE-01` | Missing Gemini Key | AI Callables available. `GEMINI_API_KEY` is not set. | 1. Invoke `analyzeFitness` via HTTP function. | Function returns a graceful error or fails cleanly without crashing the main CRM server. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Integrations

When writing the `18_integrations.spec.js` file, strictly adhere to these module-specific rules:

1. **Callable Simulation (Pos-01):**
   - You cannot easily automate the physical mobile app. Instead, simulate the member app by directly invoking the Firebase Callable functions (`verifyQrScan`, `linkMemberProfile`) via the Firebase JS SDK in your Playwright test context.
2. **HTTP Handshake Mocking (Pos-02):**
   - Use Playwright's `request` context to send a direct HTTP GET simulating the ZKTeco device to the Express listener, and assert that the Firestore database is updated.
