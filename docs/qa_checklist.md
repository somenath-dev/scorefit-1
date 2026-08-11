# ScoreFit E2E QA Checklist

This QA Checklist has been synthesized by analyzing the ScoreFit Business Specification Documents (BSD). It applies rigorous black-box test design techniques—Equivalence Partitioning (EP), Boundary Value Analysis (BVA), State Transition Testing, and Error Guessing/Fault Injection—from the perspective of a Principal QA Automation & Manual Test Architect.

---

## 📋 Requirement Analysis & Test Mapping

The requirements from the BSD have been mapped using the following schema:
- **`REQ-AUTH`**: Authentication & Authorization (Module 01)
- **`REQ-TENT`**: Tenant & Branch Management (Module 02)
- **`REQ-MEMB`**: Member Directory & Derived Status (Module 03)
- **`REQ-LEAD`**: Lead Lifecycle & Conversion (Module 04)
- **`REQ-SUB`**: Subscriptions & Entitlements (Module 06)
- **`REQ-SALE`**: Sales, POS & Checkout (Module 07)
- **`REQ-PAY`**: Payments & Refunds (Module 08)
- **`REQ-INV`**: Invoices & Taxation (Module 09)
- **`REQ-ATT`**: Biometric & Attendance Logs (Module 10)
- **`REQ-STFF`**: Staff Roles & RBAC (Module 13)

---

## 🛡️ Zone A: Functional & Positive Verification

Verify core business workflows operate as intended under standard operational profiles.

| Test ID | Requirement Map | Test Title | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-A-01** | `REQ-MEMB-5.1` | Create Valid Member | 1. Navigate to `/members`. <br> 2. Click "Add Member". <br> 3. Fill in name, 10-digit phone, and gender. <br> 4. Click "Create Member". | Member is successfully created, appears in member list, and database record is saved. | **High** |
| **TC-A-02** | `REQ-MEMB-5.2` | Member Derived Status - Active Subscription | 1. Assign an active subscription to an `inactive` member. <br> 2. Wait for Cloud Function execution or trigger recomputation. | Member's derived status changes to `active` automatically. | **Critical** |
| **TC-A-03** | `REQ-LEAD-5.2` | Lead-to-Member Conversion | 1. Locate an active Lead. <br> 2. Trigger "Convert to Member" POS transaction. <br> 3. Complete purchase of a subscription plan. | Lead is converted; member profile created; Lead status updated to `converted`. | **High** |
| **TC-A-04** | `REQ-SUB-5.3` | Subscription Pause & Activation | 1. Initiate a pause request for a member subscription. <br> 2. Set start date to today and duration to 14 days. | Subscription status updates to `paused`; Member pause projection shows `paused_inactive`. | **High** |
| **TC-A-05** | `REQ-SALE-5.1` | POS Checkout with GST Calculations | 1. Add a service plan (taxable at 18% GST) to cart. <br> 2. Apply a 10% discount coupon. <br> 3. Complete checkout. | Net price, GST amount, and final total are calculated accurately (Net = (Base - Discount) * 1.18). | **Critical** |
| **TC-A-06** | `REQ-ATT-5.1` | Biometric Punch Logs Verification | 1. Trigger simulated ZKTeco punch event for a registered member ID. <br> 2. Inspect active attendance logs in Dashboard. | Punch log is registered, matched to the member, and timestamped in `Asia/Kolkata` timezone. | **Medium** |

---

## ⚡ Zone B: Negative & Boundary Value Testing

Inject extreme values, invalid formats, and boundary inputs to test resilience and constraint validation.

| Test ID | Requirement Map | Test Title | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-B-01** | `REQ-MEMB-5.1` | Phone Number Boundary Length | 1. Try to create a member with 9 digits. <br> 2. Try with 11 digits. <br> 3. Try with exactly 10 digits. | Validation error is thrown for 9 and 11 digits ("Phone must be exactly 10 digits"). 10 digits succeeds. | **Critical** |
| **TC-B-02** | `REQ-MEMB-5.1` | Date of Birth Leap Year & Senior Boundary | 1. Try to set DOB to `29/02/2000` (leap year). <br> 2. Try to set DOB to current year minus 120 (extreme boundary). | `29/02/2000` is accepted; a DOB older than 120 years displays validation alert or fails gracefully. | **Medium** |
| **TC-B-03** | `REQ-TENT-5.3` | Workspace Tier Member Seat Limit | 1. Set workspace tier limit (`maxMembers` = 100). <br> 2. Populate workspace to 100 members. <br> 3. Attempt to add the 101st member. | Creation is blocked; system displays a "Tier limit reached. Upgrade plan" error notification. | **High** |
| **TC-B-04** | `REQ-SUB-5.3` | Negative/Zero Subscription Pause Days | 1. Initiate a subscription pause. <br> 2. Enter `-5` or `0` as the pause duration. | Validation error: "Pause duration must be at least 1 day and within policy limits". | **High** |
| **TC-B-05** | `REQ-PAY-5.2` | Excess Refund Amount Injection | 1. Process payment of ₹1,000. <br> 2. Attempt to refund ₹1,001 on the invoice. | System blocks transaction: "Refund amount cannot exceed invoice/payment balance". | **Critical** |

---

## 🚨 Zone C: Safety, Fail-Safe & Hardware Degradation

Simulate network outages, biometrics downtime, and cloud function timeouts.

| Test ID | Requirement Map | Test Title | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-C-01** | `REQ-ATT-5.2` | Biometric Offline Mode (Buffer Sync) | 1. Disconnect network connectivity to the ZKTeco biometric device. <br> 2. Perform 5 check-ins. <br> 3. Re-establish network connectivity. | Punch logs are buffered locally on the hardware device and synced sequentially once online. | **Critical** |
| **TC-C-02** | `REQ-SALE-5.4` | POS Idempotent Checkout Network Failure | 1. Initiate checkout API call. <br> 2. Interrupt network mid-request (simulate connection drop). <br> 3. Re-submit same checkout payload. | Server detects duplicate token, avoids double-charging, and returns the existing checkout resource. | **Critical** |
| **TC-C-03** | `REQ-AUTH-5.4` | Firebase Auth Token Expiry & Session Refresh | 1. Force Firebase auth token to expire. <br> 2. Perform background client API request. | Silent refresh token call succeeds, updating session credentials without routing to login screen. | **High** |
| **TC-C-04** | `REQ-TENT-5.4` | Database Deletion Rollback | 1. Trigger soft delete for a member. <br> 2. Induce a database timeout during child record updates (subscriptions/pauses). | Transaction rolls back, restoring member state and logging the database exception. | **High** |

---

## 📊 Zone D: Performance & Telemetry Latency

Check response times under heavy loads, report execution metrics, and analytics limits.

| Test ID | Requirement Map | Test Title | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-D-01** | `REQ-ATT-5.3` | Biometric Punch Log Telemetry Latency | 1. Trigger 50 concurrent punch logs on ZKTeco device. <br> 2. Measure latency until logs appear in dashboard. | Telemetry latency from hardware check-in to UI update is less than 3 seconds. | **Medium** |
| **TC-D-02** | `REQ-REP-5.1` | Financial Reports Generation Latency | 1. Run monthly financial report on a tenant with 10,000+ invoices. | Report is generated and downloadable within 5 seconds without cloud function timeouts. | **High** |
| **TC-D-03** | `REQ-MEMB-5.3` | Bulk Member Import Performance | 1. Upload CSV file containing 1,000 member records. | Validation and insert processing completes in less than 30 seconds; progress bar updates smoothly. | **Medium** |

---

## 🔐 Zone E: Security & Access Control

Verify RBAC, path traversal prevention, custom claims, and cross-tenant isolation.

| Test ID | Requirement Map | Test Title | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-E-01** | `REQ-STFF-5.1` | RBAC Privilege Escalation Guard | 1. Log in as a staff member with `members:read` only. <br> 2. Try to POST a new member payload via direct REST endpoint. | Access is denied; response returns `403 Forbidden` and logs unauthorized action attempt. | **Critical** |
| **TC-E-02** | `REQ-TENT-5.1` | Cross-Tenant Data Isolation | 1. Log in as Tenant A owner. <br> 2. Attempt to retrieve a member record belonging to Tenant B using member ID. | Server blocks request with `404 Not Found` or `403 Forbidden` due to tenant workspace context validation. | **Critical** |
| **TC-E-03** | `REQ-MEMB-5.4` | Hard-Delete Bypass Prevention | 1. Send delete request via API using normal staff credentials. <br> 2. Try to invoke physical deletion endpoint. | Only callable soft delete is permitted; physical delete is blocked and limited to Super Admin. | **Critical** |
| **TC-E-04** | `REQ-AUTH-5.2` | Firebase Custom Claims Sync | 1. Update staff permissions in Settings. <br> 2. Verify Firebase Custom Claims token updates immediately. | Permissions update, token is refreshed, and new custom claims are reflected on subsequent client requests. | **High** |
