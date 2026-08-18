# 17 — Notifications Manual & Automation QA Checklist

This checklist translates the ScoreFit Notifications business specification (`docs/business-specification/17-notifications.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify in-app push center and push token resolution.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-NOTIF-POS-01` | View In-App Feed | Staff has unread notifications. | 1. Click Notification Bell in header. | Flyout/feed renders. Unread items are bolded. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-NOTIF-POS-02` | Mark as Read | Feed is open. | 1. Click on an unread notification or "Mark all read". | Doc is updated (`read: true`, `readAt` set). Unread badge counter decrements. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-NOTIF-POS-03` | FCM Push Delivery (Inline) | Staff logged in with push enabled (`fcmToken` saved). | 1. Create a scenario that triggers a push (e.g., QR lead scan → `LEAD_HOT_ASSIGNED`). | FCM payload is sent. Native notification appears if backgrounded. In-app doc created. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify token absence fallback.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-NOTIF-NEG-01` | Push Without Token | User cleared push settings (no `fcmToken`). | 1. Trigger push event (e.g., `OFFER_PUBLISHED`). | Server skips FCM dispatch for that user. In-app document is still persisted. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-NOTIF-NEG-02` | View Others' Feed | Staff authenticated. | 1. API request to read `/users/{other-uid}/notifications`. | Firestore rule denies read (`permission-denied`). | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify owner mirroring and cron dispatches.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-NOTIF-EDGE-01` | Owner Mirroring | Admin (gym owner) account exists. | 1. Member's subscription activates. | Member receives `subscription_activated`. Admin receives the mirrored alert, but `persistInApp` is handled carefully to avoid double-writes. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-NOTIF-EDGE-02` | Cron Dispatched Push | Member has subscription expiring tomorrow. | 1. Trigger `checkExpiredSubscriptions` via HTTP. | `subscription_expiring_soon` notification created and FCM dispatched. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Notifications

When writing the `17_notifications.spec.js` file, strictly adhere to these module-specific rules:

1. **In-App Assertion (Pos-01, Pos-02):**
   - Directly interacting with native browser FCM push prompts via Playwright is flaky and discouraged. Instead, focus entirely on the CRM Notification Bell. Assert that the unread badge counter updates and the DOM reflects the in-app document (`read` state changes).
2. **Cron Trigger Simulation (Edge-02):**
   - You must simulate a cron trigger by directly invoking the Firebase HTTP endpoint for the cron job while the database is in a known mock state (e.g., a subscription ending exactly 3 days from now). After the trigger, query the `users/{uid}/notifications` collection to assert the alert was generated.
3. **Owner Mirroring Verification:**
   - Execute an action as a standard member/staff, then switch to the Admin context and assert the notification exists in the Admin's feed.
