# ScoreFit — QA & E2E Test Checklist Suite

This folder holds the QA checklists for all 20 ScoreFit modules: **1,073 test cases** for manual testing and Playwright automation. Each checklist is based on the matching specification in [`docs/business-specification/`](../docs/business-specification/), which was checked against the live app on `2026-12-30`.

> **⚠️ The `Automation Status` column inside the 20 checklists does not describe this repository.** It cites specs from the separate `rbac-pipeline-1` project, such as `tests/membermanagement/` and `tests/posmanagement/`, which do not exist here. The run commands at the end of those checklists (`--project=setup`, `--project=all-branches`) do not work here either. Use the matrix and commands in this file until the checklists are remapped.

- **Test environment:** `https://scorefit-dev.web.app`
- **Checked live as:** `Admin` only, on workspace `Demogym`, `Main Branch`, `Growth Plan`. Rules for other roles were not confirmed live.

---

## 📂 Directory Structure & Module Index

```text
final-checklist/
├── README.md                          # This index and execution guide
├── 01_authentication_checklist.md     # Module 01: Sign-In, Sign-Up, Password Reset, Route Guards & Invites
├── 02_tenant_management_checklist.md  # Module 02: Workspaces, Branches, Plan Billing & Pricing
├── 03_members_checklist.md            # Module 03: Member Directory, Profile Tabs, Statuses & Member Settings
├── 04_leads_checklist.md              # Module 04: Lead Stages, Member Requests, Lead Setup & Conversion
├── 05_plans_and_services_checklist.md # Module 05: Setup Hub, Membership & Service Plans, Packages, Charges & Offers
├── 06_subscriptions_checklist.md      # Module 06: Subscriptions, Pauses, Queued Plans & Renewals
├── 07_sales_checklist.md              # Module 07: New Sale Dialog, Orders & Correct Sale
├── 08_payments_checklist.md           # Module 08: Payments, Refunds & Coupons Lock
├── 09_invoices_checklist.md           # Module 09: Invoice Preview, GST Switches & WhatsApp Message
├── 10_attendance_checklist.md         # Module 10: Member & Staff Punches, History, Devices & My Attendance
├── 11_products_checklist.md           # Module 11: Product Catalog, Categories, Brands & Suppliers
├── 12_inventory_checklist.md          # Module 12: Receive Stock, Adjust Stock & Stock Movements
├── 13_staff_and_roles_checklist.md    # Module 13: Staff Wizard, System Roles, Leaves & Payroll
├── 14_marketing_checklist.md          # Module 14: Community, Public Profile, Offers & Coupons
├── 15_reports_checklist.md            # Module 15: Dashboard, Report Categories & CSV Export
├── 16_settings_checklist.md           # Module 16: Workspace Settings Hub, Business Details & Account Settings
├── 17_notifications_checklist.md      # Module 17: In-App & Push Alerts, Categories & Quiet Hours
├── 18_integrations_checklist.md       # Module 18: Devices, Plugins, Score.fit AI, QR & Public Links
├── 19_facilities_checklist.md         # Module 19: Facility Plans, Units, Bookings & Deposits
└── 20_training_checklist.md           # Module 20: Workout, Yoga, Cardio & Diet Plans, Session Packs, Calendar & Events
```

---

## 📊 Summary Matrix

| # | Module | Main Routes | Positive | Negative | Edge | Total Cases | Test Folder in This Repo | Tests |
| :- | :--- | :--- | -: | -: | -: | -: | :--- | -: |
| **01** | [Authentication](01_authentication_checklist.md) | `/signin`, `/signup`, `/settings`, `/unauthorized` | 22 | 22 | 20 | **64** | `tests/authentication`, `tests/sign-in`, `tests/sign-up` | 38 |
| **02** | [Tenant Management](02_tenant_management_checklist.md) | `/branches`, `/branches/new`, `/billing-invoice`, `/pricing` | 25 | 18 | 14 | **57** | `tests/tenentmanagement` | 15 |
| **03** | [Members](03_members_checklist.md) | `/members`, `/members/:id`, `/member-settings` | 31 | 21 | 18 | **70** | `tests/members` | 13 |
| **04** | [Leads](04_leads_checklist.md) | `/leads`, `/leads/:id`, `/leads/member-requests`, `/lead-settings` | 25 | 14 | 17 | **56** | None | 0 |
| **05** | [Plans & Services](05_plans_and_services_checklist.md) | `/setup`, `/plans`, `/session-plans`, `/packages`, `/fees`, `/offers` | 27 | 22 | 14 | **63** | `tests/membership-plan`, `tests/service-plan` | 17 |
| **06** | [Subscriptions](06_subscriptions_checklist.md) | `/sales/memberships`, `/members/:id` | 19 | 14 | 16 | **49** | None | 0 |
| **07** | [Sales & Orders (POS)](07_sales_checklist.md) | `/sales/orders`, `/sales/services`, and the `New Sale` dialog | 30 | 16 | 15 | **61** | `tests/orders` | 12 |
| **08** | [Payments](08_payments_checklist.md) | `/payments-workspace/payments`, `/payments-workspace/refunds`, `/payments-workspace/coupons` | 21 | 12 | 11 | **44** | `tests/payments` | 10 |
| **09** | [Invoices](09_invoices_checklist.md) | `/sales/orders`, `/payments-workspace/payments`, `/tenant-settings` | 15 | 10 | 14 | **39** | None | 0 |
| **10** | [Attendance](10_attendance_checklist.md) | `/attendance`, `/me?view=attendance`, `/devices` | 18 | 12 | 12 | **42** | `tests/attendance` | 11 |
| **11** | [Products](11_products_checklist.md) | `/products/catalog`, `/products/suppliers` | 19 | 12 | 12 | **43** | `tests/product-catalog` | 4 |
| **12** | [Inventory](12_inventory_checklist.md) | `/products/inventory`, `/products/receive-stock`, `/products/movements` | 19 | 10 | 14 | **43** | None | 0 |
| **13** | [Staff & Roles](13_staff_and_roles_checklist.md) | `/staff`, `/staff/roles`, `/staff/leaves`, `/staff/payroll` | 27 | 15 | 16 | **58** | `tests/staff` | 13 |
| **14** | [Marketing](14_marketing_checklist.md) | `/members/community`, `/community-settings`, `/public-profile`, `/offers` | 22 | 15 | 16 | **53** | None | 0 |
| **15** | [Reports](15_reports_checklist.md) | `/`, `/reports`, `/reports/financial` | 19 | 8 | 13 | **40** | None | 0 |
| **16** | [Settings](16_settings_checklist.md) | `/workspace-settings`, `/tenant-settings`, `/sales-access`, `/settings` | 29 | 16 | 19 | **64** | None | 0 |
| **17** | [Notifications](17_notifications_checklist.md) | `/notification-settings`, `/settings`, and the bell drawer | 18 | 8 | 12 | **38** | None | 0 |
| **18** | [Integrations](18_integrations_checklist.md) | `/devices`, `/plugins`, `/ai-assistant` | 25 | 15 | 16 | **56** | None | 0 |
| **19** | [Facilities](19_facilities_checklist.md) | `/facility-plans`, `/facilities`, `/sales/facility-bookings` | 28 | 18 | 20 | **66** | None | 0 |
| **20** | [Training](20_training_checklist.md) | `/training/workouts/plans`, `/training/diet/plans`, `/sales/services`, `/calendar` | 33 | 18 | 16 | **67** | None | 0 |
| | **Total** | | **472** | **296** | **305** | **1,073** | | **133** |

- **Tests** counts Playwright tests per browser. It shows which tests exist, not which checklist cases are covered or whether the tests pass.
- `None` means there is no dedicated folder. Some flows are touched by other tests: the order tests check the invoice preview, and the product tests add stock.
- Test IDs in the specs (e.g. `TC-POS-MEMBER-01`) are not the checklist IDs (e.g. `TC-MEM-POS-01`), so do not match them by number.

Update this table when cases or tests change.

---

## 🔎 How to Read the Checklists

| Column | Value | Meaning |
| :--- | :--- | :--- |
| **Spec Basis** | `Live` | Seen in the live app. A mismatch is a likely defect. |
| | `Legacy` | Comes from older code notes and was not confirmed live. Check with the team before logging a defect. |
| | `Live / Legacy` | Part was seen live and part comes from older code notes. |
| | `Derived` | A QA scenario or expectation that the spec does not state. |
| **Automation Status**<br>(refers to `rbac-pipeline-1`) | `Automated` | An existing test performs and checks the scenario. It does not mean the test currently passes. |
| | `Partial` | An existing test covers only part of the scenario. |
| | `Pending` | No automated test exists. |

Each checklist also lists **Known Defects & Limitations** and **Open Questions for the Product Team**. Read both before logging a new defect.

**Test case IDs:** Modules 09 and 12 both use the `TC-INV-` prefix. Quote the module number with these IDs, e.g. `09 / TC-INV-POS-01`.

---

## ⚡ Execution Guidelines for QA Engineers

### Manual testing
1. Read the module's test data and safety notes first.
2. Follow the **Execution Steps** and compare with the **Expected Result**.
3. Mark `Pass` or `Fail` in the **Manual Check** column.
4. If a case says "record actual behavior", note what happens and share it with the product team.

### Automated testing

> **⚠️ The tests change data in the shared dev workspace.** Check these before running them:
> - `tests/attendance` punches attendance for existing members and staff, and clocks the signed-in user in and out.
> - `tests/orders` and `tests/service-plan/edge-flow` create real sales for members already in the list.
> - `tests/members/edge-flow` can suspend, pause, or re-link an existing member when those buttons are shown.
> - `tests/members`, `tests/membership-plan`, `tests/service-plan`, `tests/product-catalog`, and `tests/staff` create records. Not all of them are cleaned up.
> - `tests/sign-up/positive-flow` creates a new account and business.
> - `tests/tenentmanagement` creates a workspace, branch, and department, and changes the city in the tenant settings.
> - `tests/authentication/edge-flow` tries to delete an account and expects the app to refuse.

Run commands from the repository root. Always add `--project=chromium` unless you want all three browsers: without it, each test runs in Chromium, Firefox, and WebKit and creates its data three times.

List tests without running them:
```bash
npx playwright test tests/members/ --project=chromium --list --reporter=list
```

Run one feature, one flow, or one test:
```bash
npm run test:members -- --project=chromium
npx playwright test tests/orders/edge-flow/ --project=chromium
npx playwright test tests/members/ --project=chromium --grep "TC-POS-MEMBER-01"
```

Keep the trailing `/` on folder paths. Without it, `tests/members` also matches `tests/membership-plan`.
