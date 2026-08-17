# ScoreFit Members Edge Flow E2E Test Plan

## 1. Objectives
Validate all complex status derivation and edge cases on the Member Directory page of the ScoreFit application, ensuring:
- Legacy access logic works when access flag is disabled.
- Strict access separation logic works when access flag is enabled (preventing active status for sessions without during_service policy).
- Manual status suspension takes priority over newly added active entitlements.
- Entitlement paused logic works properly when multiple entitlements exist.
- New member guards protect against inactivity nudges.
- Member re-linking handles idempotency gracefully.

---

## 2. Scope
This test plan covers E2E UI and functional automation assertions for edge conditions specified in the members module business documentation.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-EDGE-MEM-01** | Session-Only Access Without Membership (Flag Off) | Add a PT session to a member when `salesSettings.accessRequiresMembership` is `false`. | Status computes to `active`. |
| **TC-EDGE-MEM-02** | Session-Only Access with Strict Policy (Flag On) | Add a PT session to a member when `salesSettings.accessRequiresMembership` is `true`. | Status remains `inactive` unless the session grants access. |
| **TC-EDGE-MEM-03** | Suspended Status Override Priority | Add a subscription to a manually suspended member. | Member status stays `suspended`, but keeper pointer remains. |
| **TC-EDGE-MEM-04** | Paused Sessions Ignored when Active Subs Exist | Pause a member-session while an active subscription exists. | Member status remains `active`. |
| **TC-EDGE-MEM-05** | Inactivity Nudge Guard for New Members | Check inactivity logic for a member who joined within 7 days. | Job ignores member; no nudge is sent. |
| **TC-EDGE-MEM-06** | Idempotent Member-App Re-Link | Attempt to link a profile to a UID that is already linked to it. | Operation succeeds silently returning `ALREADY_LINKED`. |

---

## 4. Test Configuration & Environment
- **Automation Framework**: Playwright JS
- **Config file**: `member-edge-config.js`
- **Credential Role**: Staff / Admin

---

## 5. Execution Instructions
Run the member page edge tests from the project root using:
```bash
npx playwright test tests/members/edge-flow/member-edge.spec.js
```
