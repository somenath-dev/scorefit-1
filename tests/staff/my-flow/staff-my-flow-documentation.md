# ScoreFit Live Staff Management - Inactive Trainer Assignment Flow Documentation

This document outlines the end-to-end (E2E) test case design for the trainer assignment flow, specifically investigating the behavior when assigning an inactive trainer as the default trainer for a service plan.

---

## 📋 Scenario Overview

This test case verifies the system constraint and storefront behavior when a service plan is created with an inactive trainer assigned as the default trainer.

- **Test ID:** TC-FLOW-STAFF-TRAINER-01
- **Live URLs:**
  - Staff Management: `https://scorefit-dev.web.app/staff`
  - Service Plans: `https://scorefit-dev.web.app/session-plans`
  - Storefront/Member Page: `https://scorefit-dev.web.app/members`

---

## ⚡ Test Case Steps & Details

### Steps to Reproduce

1. **Navigate to Staff Management:** Access the staff management tab at `/staff`.
2. **Create Trainer:** Click "Add Staff", fill in the details, and designate the new member's role as a **Trainer**.
3. **Set Status to Inactive:** Edit or set this newly created trainer's status to **Not Active** (Inactive).
4. **Navigate to Service Plans:** Go to the `/session-plans` page.
5. **Create Service Plan:** Click "Add Service" to initialize the creation of a new session/service plan.
6. **Assign Inactive Trainer:** Set the newly created **Not Active** trainer as the **Default Trainer** for this service plan.
7. **Save & Publish:** Save and publish the service plan.
8. **Navigate to Member Page:** Access the storefront/member page at `/members`.

---

## 🔍 Results & Findings

### Expected Result
The service plan should either:
- Be hidden from sale on the storefront/member page, or
- The system should block assigning an inactive trainer as a default staff member during the service plan creation process.

### Actual Result
The service plan remains active and available for purchase on the storefront/member page, even though it has an inactive trainer assigned who cannot fulfill the service.

---

## Execution Command

When the E2E script for this flow is implemented, it can be run using:

```bash
npx playwright test MyWork/StaffWindow/MyFlow/Staff_MyFlow.spec.js
```

To run using Playwright UI mode:
```bash
npx playwright test MyWork/StaffWindow/MyFlow/Staff_MyFlow.spec.js --ui
```
