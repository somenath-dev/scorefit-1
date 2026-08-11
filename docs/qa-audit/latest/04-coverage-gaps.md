# Coverage Gaps

Which features have only "happy path" tests, with no check for what happens when something goes wrong or hits a boundary. (Where a doc-only edge/negative folder exists but has no test code, that's tracked in `03-documentation-traceability.md` — this report is about folders that don't even exist yet.)

| ID | Where | What's wrong (plain language) | Why it matters | Severity | Suggested fix |
|---|---|---|---|---|---|
| COV-01 | `tests/attendance/` | Only has a positive-flow folder — no negative-flow, no edge-flow folder at all. | Attendance/check-in is a daily-use core feature; nothing verifies what happens on a failed check-in, duplicate punch, or invalid biometric read. | High | Add `negative-flow/` (and `edge-flow/` if boundary cases exist) following the same 3-file pattern as other features. |
| COV-02 | `tests/members/` | Only has a positive-flow folder. | Member creation/editing is core to the app; no coverage for invalid input, duplicate members, or derived-status edge cases. | High | Same fix as COV-01. |
| COV-03 | `tests/payments/` | Only has a positive-flow folder. | Payments touch money — the one area where "what happens when it fails" matters most, and it's completely untested. | High | Same fix as COV-01, prioritize negative-flow (declined payment, partial payment, refund failure). |
| COV-04 | `tests/sign-in/`, `tests/sign-up/` | Both have positive and negative flows but no edge-flow. | Boundary cases (e.g. max-length input, rapid repeated attempts, session edge cases) are untested; lower risk than COV-01–03 since the core error paths are already covered. | Low | Add `edge-flow/` if/when boundary cases are identified as worth testing — not urgent. |
| COV-05 | `tests/staff/` | Has positive, negative, and a staff-specific `my-flow`, but no edge-flow. | RBAC/permission logic tends to have the most boundary conditions (role changes mid-session, permission overlaps) — worth a deliberate check that none are missing, rather than assuming `my-flow` covers it. | Low | Review whether `my-flow` already covers the boundary cases, or add `edge-flow/` if not. |
