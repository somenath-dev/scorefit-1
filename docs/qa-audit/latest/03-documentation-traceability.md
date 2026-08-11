# Documentation Traceability

Every flow folder is supposed to have a documentation file that describes test cases *and* the test code that implements them, so the docs stay trustworthy as a checklist. These are the places where that link is broken.

| ID | Where | What's wrong (plain language) | Why it matters | Severity | Suggested fix |
|---|---|---|---|---|---|
| DOC-01 | `tests/orders/negative-flow/order-negative-documentation.md` | This file lists negative-flow test cases for orders, but there's no `.spec.js` or `-config.js` in the folder — the tests it describes were never written. | Anyone checking "do we test bad-order scenarios?" reads the doc, sees a full checklist, and wrongly concludes yes. The doc is actively misleading, not just incomplete. | High | Either implement the spec/config to match the documented cases, or mark the doc clearly as "planned, not implemented" until it's built. |
| DOC-02 | `tests/membership-plan/edge-flow/membership-edge-documentation.md` | Same pattern — edge-case test plan exists in writing, no test code behind it. | Same risk as DOC-01, scoped to membership-plan boundary cases. | Medium | Same fix as DOC-01. |
| DOC-03 | `tests/service-plan/edge-flow/service-edge-documentation.md` | Same pattern for service-plan edge cases. | Same risk as DOC-01, scoped to service-plan boundary cases. | Medium | Same fix as DOC-01. |
