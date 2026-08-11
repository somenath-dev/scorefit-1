---
name: generate-tests-from-checklist
description: Generates end-to-end, happy path, and negative flow JavaScript test files directly from an existing QA checklist pasted by the user.
---

# Generate Test Scripts from Pasted QA Checklist

When the user provides or pastes a QA checklist, convert every test case into executable JavaScript test files.

## Workflow

1. **Parse the Pasted Checklist:**
   - Group the checklist items into **Happy Path**, **Negative Path**, and **Edge Cases / Boundary Conditions**.
   - Map each item to an individual test case (`test()` or `it()` block).

2. **Determine Framework & Structure:**
   - Detect existing testing setup in `package.json` (Playwright, Cypress, Jest, Supertest, etc.).
   - If non-existent, default to **Playwright JS** for UI/E2E or **Jest** for API/Unit.

3. **Generate JavaScript Test Files:**
   - Create organized test scripts covering 100% of the pasted checklist cases.
   - Include modular test structure (Page Object Model or utility helpers where relevant).
   - Add mock data, proper setup/teardown hooks (`beforeEach`, `afterEach`), and explicit assertions for both expected passes and expected failures.

## Instructions
- Prompt the user to paste their QA checklist if not provided in the initial input.
- Write the complete test files directly into the workspace test directory.
