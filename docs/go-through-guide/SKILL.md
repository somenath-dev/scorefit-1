---
name: business analysis
description: >
  Business Analysis skill for the ScoreFit gym-management SaaS. Provides a structured guide to reading, interpreting, and cross-referencing the 20 business-specification chapters. Use this skill when analyzing feature scope, drafting test coverage plans, writing QA checklists, understanding permission matrices, identifying risk areas, or explaining any business rule to a non-technical audience.
---

# ScoreFit Business Analysis Guide

## Purpose

This skill provides a **complete, cross-referenced map** of the ScoreFit product's business specifications. It is designed to help you:

- Quickly locate the authoritative chapter for any feature or domain question.
- Navigate **cross-cutting concepts** that span multiple modules.
- Identify **failure conditions**, **edge cases**, and **known limitations** before writing test scenarios.
- Understand **permission matrices** and **RBAC rules** per module.

> **Source of Truth:** All behavior in this skill reflects actual source code. When documentation and code diverge, the code (and its business-spec chapter §19 Traceability) wins.

---

## Module Map

| # | Module | Key Scope | Chapter File |
|---|--------|-----------|--------------|
| 01 | **Authentication** | Firebase Auth, sessions, custom claims, invites, route guards | [01-authentication.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/01-authentication.md) |
| 02 | **Tenant Management** | Workspaces, branches, departments, tiers, onboarding | [02-tenant-management.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/02-tenant-management.md) |
| 03 | **Members** | Member records, derived status, pause, soft-delete, app linking | [03-members.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/03-members.md) |
| 04 | **Leads** | Lead lifecycle, follow-ups, conversion, QR capture | [04-leads.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/04-leads.md) |
| 05 | **Plans & Services** | Membership plans, session plans, offers, fees, catalog tags | [05-plans-and-services.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/05-plans-and-services.md) |
| 06 | **Subscriptions** | Membership entitlements, activation, expiry, queue, pause | [06-subscriptions.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/06-subscriptions.md) |
| 07 | **Sales & Orders (POS)** | Checkout, cart, line resolution, fulfillment, cancel/refund/void | [07-sales.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/07-sales.md) |
| 08 | **Payments** | Payment capture, allocation, refunds, overdue | [08-payments.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/08-payments.md) |
| 09 | **Invoices** | GST invoices, numbering, tax breakdown, balances | [09-invoices.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/09-invoices.md) |
| 10 | **Attendance** | Punch logs, biometric (ZKTeco), staff tracking, retention analytics | [10-attendance.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/10-attendance.md) |
| 11 | **Products (Catalog)** | Products, variants, categories, brands, suppliers | [11-products.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/11-products.md) |
| 12 | **Inventory (Stock)** | Balances, movements, purchases, cost/profit, restock | [12-inventory.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/12-inventory.md) |
| 13 | **Staff & Roles** | Staff directory, roles, RBAC permissions, seat limits | [13-staff-and-roles.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/13-staff-and-roles.md) |
| 14 | **Marketing** | Offers, community messages, lead outreach, QR acquisition | [14-marketing.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/14-marketing.md) |
| 15 | **Reports** | Dashboard, financial, attendance, product reports | [15-reports.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/15-reports.md) |
| 16 | **Settings** | Gym/branch/profile settings, tax/GST, tier, access policy | [16-settings.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/16-settings.md) |
| 17 | **Notifications** | FCM push, in-app feed, owner mirroring | [17-notifications.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/17-notifications.md) |
| 18 | **Integrations** | Firebase, ZKTeco, member app, Gemini, QR, placeholders | [18-integrations.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/18-integrations.md) |
| 19 | **Facilities** | Facility assets, plans, bookings, legacy reservations | [19-facilities.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/19-facilities.md) |
| 20 | **Training** | Member sessions (PT packs), redemption, workout tracking | [20-training.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/20-training.md) |

---

## How to Read Each Chapter

Every business-specification chapter follows a consistent structure. Use this map to jump directly to what you need:

| Section | What It Contains | When to Read |
|---------|-----------------|--------------|
| **§1 Overview** | Purpose, scope, business objectives | First stop for any new feature |
| **§2 Business Concepts** | Glossary of domain terms | When unfamiliar with terminology |
| **§3 Actors** | Who can do what at a high level | Before writing permission tests |
| **§4 Entry Points** | Routes, Cloud Functions, scheduled jobs | When mapping test URLs or triggers |
| **§5 Features** | Feature-by-feature breakdown with pre/postconditions | Happy path test design |
| **§6 Workflows** | Step-by-step business flows including exceptional paths | Negative & edge flow test design |
| **§7 Business Rules** | Hard rules with source file citations | Assertions and validation logic |
| **§8 Validation Rules** | Client (Zod) and server-side validation | Form validation negative tests |
| **§9 Permission Matrix** | Table of who can perform each operation | RBAC/security test scenarios |
| **§10 State Model** | Status lifecycles and transitions | Edge-case and transition tests |
| **§11 Data Model** | Firestore schema and relationships | Understanding test data |
| **§12 Business Calculations** | Formulas (pricing, dates, scores, risk bands) | Boundary value and calculation tests |
| **§13 Side Effects** | What else changes when an operation runs | Verifying downstream impacts |
| **§14 Dependencies** | Upstream/downstream module links | Tracing cascaded failures |
| **§15 Failure Conditions** | Documented error scenarios | Negative test case inventory |
| **§16 Edge Cases** | Known quirky or boundary behaviors | Edge-flow test cases |
| **§17 External Integrations** | Third-party services (ZKTeco, FCM, Gemini) | Integration testing scope |
| **§18 Known Limitations** | Not-implemented, stub, or placeholder features | Do NOT test these — expected to be absent |
| **§19 Traceability** | Business rule → source file/line mapping | Pinpointing bugs or reading source |

---

## Cross-Cutting Concepts Quick Reference

When a behavior spans multiple modules, use this table to find all relevant chapters:

| Concept | Primary Chapter | Related Chapters |
|---------|----------------|-----------------|
| Permissions / `pMask` claims | **13** Staff & Roles | **01** Authentication |
| Tier gating (`workspacePlan`) | **02** Tenant Management | **16** Settings, all modules |
| GST / Tax invoicing | **09** Invoices | **07** Sales, **16** Settings |
| Member entitlement derivation | **03** Members | **06** Subscriptions, **20** Training |
| Member sessions / redemption | **20** Training | **05** Plans, **07** Sales, **10** Attendance |
| Facilities (plans, bookings) | **19** Facilities | **07** Sales, **03** Members |
| Idempotent checkout | **07** Sales | **08** Payments, **09** Invoices |
| Sellable categories & fulfillment | **07** Sales | **05** Plans, **19** Facilities |
| Access separation flag | **03** Members, **16** Settings | **05** Plans, **19** Facilities, **20** Training |
| FCM notifications | **17** Notifications | **03**, **04**, **05**, **06**, **08** |
| Attendance & biometric | **10** Attendance | **13** Staff, **03** Members |
| Inventory & purchasing | **12** Inventory | **11** Products |
| Lead conversion to member | **04** Leads | **03** Members, **07** Sales |

---

## How to Analyze a Module for QA

Follow this workflow when writing test coverage for a new module:

### Step 1 — Read §1 Overview + §5 Features
> Understand what the module does and what features exist. Note all pre/postconditions.

### Step 2 — Read §6 Workflows
> Map out the **happy path** and every **exceptional path** listed. These become your positive and negative test cases.

### Step 3 — Read §7 Business Rules + §8 Validation Rules
> Turn each rule into an assertion. Rules with `failed-precondition` or `permission-denied` surface as negative test cases.

### Step 4 — Read §9 Permission Matrix
> Identify which roles are blocked for each operation. Create RBAC/security tests for each ❌ entry.

### Step 5 — Read §15 Failure Conditions + §16 Edge Cases
> These are your negative and edge-flow test scenarios. Map each row to a `TC-NEG-*` or `TC-EDGE-*` test case ID.

### Step 6 — Read §18 Known Limitations
> Exclude these from your test plan. Mark them as "not in scope — known limitation."

### Step 7 — Verify §19 Traceability
> If something behaves unexpectedly, find the implementation file here. Cross-check with the running app.

---

## Test Case ID Convention (from `scorefit-qa-architect` skill)

| Prefix | Flow Type | Example |
|--------|-----------|---------|
| `TC-POS-<FEATURE>-NN` | Positive (happy path) | `TC-POS-ATT-01` |
| `TC-NEG-<FEATURE>-NN` | Negative (validation/error) | `TC-NEG-MEM-02` |
| `TC-EDGE-<FEATURE>-NN` | Edge / boundary | `TC-EDGE-ATT-06` |

**Feature abbreviations:**
`ATT` = Attendance, `MEM` = Members, `AUTH` = Authentication, `STAFF` = Staff, `ORDER` = Orders/Sales, `PAY` = Payments, `SUB` = Subscriptions, `PLAN` = Plans & Services, `INV` = Inventory, `PROD` = Products, `LEAD` = Leads, `FAC` = Facilities, `TRAIN` = Training.

---

## Key Business Rules to Know (Global)

These rules apply broadly across modules and are commonly tested:

| Rule | Source Chapter |
|------|---------------|
| All financial state (orders, invoices, payments) is **server-written only** — clients are read-only | **07** Sales |
| Member `status` is **derived** from entitlements — never set manually by staff | **03** Members |
| `pMask` bit-flag permissions are cached in Firebase custom claims | **13** Staff & Roles |
| Tier gating (`workspacePlan`) restricts features on Starter vs Growth tiers | **02** Tenant Management |
| Business calendar uses `Asia/Kolkata` (IST) for all date-only logic | **06** Subscriptions |
| Checkout is idempotent via `idempotencyKey` — duplicate submissions are rejected | **07** Sales |
| Biometric punches are always `CHECK_IN` (no `CHECK_OUT` from device) | **10** Attendance |
| Physical delete is Super Admin only; staff use soft-delete callables | **03** Members |
| Snoozer risk bands: ≥7 days = Low, ≥14 days = Medium, ≥21 days = High | **10** Attendance |
| Phone must be ≥ 10 chars for member creation | **03** Members |

---

## How to Find a Business Rule Fast

Use this pattern when working with a specific question:

```
Q: "Why is X blocked?"
→ Find the module chapter → read §7 Business Rules → look for the relevant BR-N entry → check §19 for the source file.

Q: "What happens when X fails?"
→ Read §15 Failure Conditions → find the matching row → check the Behavior column.

Q: "Who can perform X?"
→ Read §9 Permission Matrix → find the operation row → see which actors show ✅ or ❌.

Q: "Is X actually implemented?"
→ Read §18 Known Limitations → if listed, it's NOT implemented yet.
```

---

## References

- [Business Specification SUMMARY.md](file:///c:/appspade%20technologies/scorefit-e2e/docs/business-specification/SUMMARY.md)
- [E2E Testing Conventions](file:///c:/appspade%20technologies/scorefit-e2e/docs/e2e-testing.md)
- [QA Checklist](file:///c:/appspade%20technologies/scorefit-e2e/docs/qa_checklist.md)
- [Focused Testing Plan](file:///c:/appspade%20technologies/scorefit-e2e/docs/go-through-guide/plan.md)
