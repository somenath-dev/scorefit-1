# ScoreFit MemberPage Positive Flow E2E Test Plan

## 1. Objectives
Validate all standard positive interactions on the MemberPage of the ScoreFit application, ensuring:
- New members can be successfully registered with valid dynamic inputs.
- Post-creation modal dialogs (like "Start a sale") function and can be dismissed without breaking the layout.
- The member list displays accurate entries, and supports correct searching by name/phone.
- Status filters (Active, Inactive, etc.) work correctly to group members.
- Individual member profiles can be navigated to and load matching metadata.

---

## 2. Scope
This test plan covers E2E UI automation on `https://scorefit-dev.web.app/members`. It is restricted to positive flows (expected success paths) under valid authorization.

---

## 3. Test Cases & Scenarios

| Test Case ID | Name | Description | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-POS-MEMBER-01** | Create and Verify Member | Input unique valid member details, click submit, dismiss sale modal, and search. | Member successfully appears in table results. |
| **TC-POS-MEMBER-02** | Search and Filter Member List | Filter table using status chips, extract a member name, and search. | Correct member record displays in the search result. |
| **TC-POS-MEMBER-03** | View Member Profile Details | Click a member row/name card from the listing table. | Profile sidebar/drawer loads and matches selected member name. |

---

## 4. Test Configuration & Environment
- **Target URL**: `https://scorefit-dev.web.app/members`
- **Automation Framework**: Playwright JS
- **Config file**: [Member_config.js](file:///c:/appspade%20technologies/scorefit-e2e/MyWork/MemberPage/PositiveFlow/Member_config.js)
- **Credential Role**: Administrator

---

## 5. Execution Instructions
Run from the root directory:
```bash
npx playwright test MyWork/MemberPage/PositiveFlow/Member_positive.spec.js
```
