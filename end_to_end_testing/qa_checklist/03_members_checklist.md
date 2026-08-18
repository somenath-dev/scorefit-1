# 03 — Members Manual & Automation QA Checklist

This checklist translates the ScoreFit Members business specification (`docs/business-specification/03-members.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify member creation, member-app linking, and pause/reactivate capabilities.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-MEM-POS-01` | Create New Member | User has `members:create`. | 1. Go to `/members`<br>2. Click Add Member<br>3. Fill name and phone (10+ digits)<br>4. Submit | Member is created with `inactive` status. Persisted in list. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-POS-02` | Pause Member Items | Active member with pausable subscription. | 1. Open Member Details<br>2. Click Pause<br>3. Select subscription and set max pause days (e.g., 7)<br>4. Submit | Pause record created. Subscription is frozen. Member status derives to `inactive` (if no other active subs exist). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-POS-03` | Reactivate Paused Items | Member has a paused item. | 1. Open Member Details<br>2. Click Reactivate on the paused item | Entitlement end date is extended by the actual paused days. Status re-derives back to `active`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-POS-04` | Soft Delete Member | Staff has `members:update` (delete callable). | 1. Open Member Details<br>2. Click Archive/Delete<br>3. Confirm | Member status changes to `deleted`. Removed from active operational lists but history retained. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-POS-05` | Link Member Profile | Consumer app user logged in, matching phone. | 1. App user requests link for this member via API. | Atomic transaction links CRM member `uid` to appuser. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify authorization gates, limits, and invalid operations are blocked.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-MEM-NEG-01` | Member Creation Limit Reached | Tenant is at `maxMembers` limit. | 1. Go to `/members`<br>2. Attempt to add a new member. | UI blocks creation. API returns permission-denied. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-NEG-02` | Direct Status Write Attempt | Staff user. | 1. Using API directly, attempt to PATCH `status = active` to a member without entitlements. | Firestore rules reject the update (status is server-derived only). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-NEG-03` | Phone Mismatch on Link | Consumer app user logged in. | 1. App user attempts to link a member with a different phone number. | `permission-denied` error. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-NEG-04` | Pause Beyond Policy Limit | Member with subscription. | 1. Attempt to pause an item for more days than the tenant's `maxPauseDays` policy allows. | Pause request rejected by server guards. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-NEG-05` | Hard Delete by Staff | Staff user. | 1. Attempt physical DELETE API call on member document. | Firestore rules reject. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Validate complex derived state rules and inactivity jobs.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-MEM-EDGE-01` | Access Separation Off (Legacy) | `accessRequiresMembership` flag is FALSE. | 1. Create a member.<br>2. Assign ONLY an active member-session (PT pack), no subscriptions. | Member status derives to `active`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-EDGE-02` | Access Separation On (Blocked) | `accessRequiresMembership` flag is TRUE. | 1. Assign ONLY an active member-session where `accessPolicy != during_service`. | Member status remains `inactive` because session doesn't grant gym access. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-EDGE-03` | Inactivity Nudge Qualification | Member is `active`, joined > 7 days ago. | 1. Mock `lastVisitedAt` to 8 days ago.<br>2. Trigger `checkInactivity` job. | Member qualifies and receives a push notification nudge. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-EDGE-04` | Auto-Expiration of Pause | Member has item paused past `maxEndDate`. | 1. Fast-forward date or trigger `checkPausedMemberItems` job. | Item is auto-reactivated or expired based on business math. Status re-derives. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-MEM-EDGE-05` | Idempotent Re-link | Member is already linked to User A. | 1. User A attempts to link the exact same member again. | Returns `ALREADY_LINKED` gracefully without error. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Members

When writing the `03_members.spec.js` file, strictly adhere to these module-specific rules:

1. **Page Object Models:** 
   - Create `MembersPage.js` and `MemberDetailsPage.js`.
2. **Derived Status Assertions:**
   - Because `status` is derived via Cloud Functions (`recomputeMemberEntitlement`), after assigning an entitlement in a test, use `page.waitForResponse` or explicit polling to wait for the Firestore UI update showing `Active` before asserting.
3. **Mocking Time (Pause Math):** 
   - To test pause and reactivate accurately (Pos-02, Pos-03), you must manipulate dates. Use Playwright's `page.clock.install()` to fast-forward time to simulate the passage of paused days so the reactivation calculation accurately extends the end date.
4. **Backend Setup for Edge Cases:**
   - For `TC-MEM-EDGE-01` and `02`, use API calls to toggle the tenant's `salesSettings.accessRequiresMembership` flag before running the test steps.
   - For `TC-MEM-EDGE-03` (Inactivity), bypass the UI entirely. Use Firebase Admin SDK to seed the specific `lastVisitedAt` state and trigger the HTTP callable for the scheduled job, then assert the notification payload output.
