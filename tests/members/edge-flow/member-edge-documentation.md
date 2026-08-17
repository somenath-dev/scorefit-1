# ScoreFit Members Page Edge Flow Documentation

This document outlines all possible end-to-end (E2E) edge flow scenarios for the Member Directory and Status Management modules.

These scenarios test boundary conditions, complex derived status logic (entitlement states), pause rules, and unique business edge cases as defined in the product specification.

---

## 📋 Edge Flow Scenarios

### 1. TC-EDGE-MEM-01: Session-Only Access Without Membership (Flag Off)
- **Objective**: Verify that a member with an active session (PT pack) but no subscription is marked as `active` when the `accessRequiresMembership` flag is OFF (legacy behavior).
- **Workflow / Steps**:
  1. Ensure tenant setting `salesSettings.accessRequiresMembership` is `false`.
  2. Select an `inactive` member with no subscriptions.
  3. Add an active member-session (PT pack).
- **Expected Behavior**: Member status recomputes to `active` (with no keeper subscription pointer).

### 2. TC-EDGE-MEM-02: Session-Only Access with Strict Policy (Flag On, No Service Access)
- **Objective**: Verify that an active session *without* `during_service` policy does not grant `active` status when strict access separation is enabled.
- **Workflow / Steps**:
  1. Ensure tenant setting `salesSettings.accessRequiresMembership` is `true`.
  2. Add an active member-session that has `accessPolicy !== 'during_service'` (e.g., `none`).
- **Expected Behavior**: Member status remains `inactive` despite the active session entitlement.

### 3. TC-EDGE-MEM-03: Suspended Status Override Priority
- **Objective**: Verify that a manually `suspended` member retains their suspended status even if new active subscriptions are added.
- **Workflow / Steps**:
  1. Suspend an active member manually via the UI.
  2. Verify status changes to `suspended`.
  3. Add a new active subscription to the member.
- **Expected Behavior**: Member status remains `suspended`, but the backend retains a keeper pointer to the active subscription.

### 4. TC-EDGE-MEM-04: Paused Sessions Ignored when Active Subs Exist
- **Objective**: Verify that paused session entitlements do not flip the member status to `inactive` if an active subscription still exists.
- **Workflow / Steps**:
  1. Member has both an active subscription and an active session.
  2. Pause only the member-session.
- **Expected Behavior**: Member status remains `active` due to the active subscription priority.

### 5. TC-EDGE-MEM-05: Inactivity Nudge Guard for New Members
- **Objective**: Verify that brand-new members (joined within 7 days) are protected from inactivity nudges even if they haven't visited in 7 days.
- **Workflow / Steps**:
  1. Identify a member whose `joinDate` is < 7 days ago and `lastVisitedAt` is older than 7 days (or null).
  2. Trigger the `checkInactivity` scheduled job logic.
- **Expected Behavior**: The member is skipped, and no inactivity push notification is sent.

### 6. TC-EDGE-MEM-06: Idempotent Member-App Re-Link
- **Objective**: Verify that re-linking a member who is already linked to the same app user is handled idempotently.
- **Workflow / Steps**:
  1. Authenticate as a user and link to a member profile successfully.
  2. Attempt to link the same member profile again.
- **Expected Behavior**: Returns `ALREADY_LINKED` gracefully without creating duplicates or throwing errors, refreshing app-user membership data.

---

## 📌 Implementation Notes

- **Setup & Teardown**: Edge cases involving tenant-level flags (e.g., `accessRequiresMembership`) require careful test isolation to not break other parallel tests.
- **Recompute Engine**: Member status relies on cloud triggers (`recomputeMemberEntitlementCallable`). Ensure playwright tests wait for backend propagation before asserting UI status changes.
