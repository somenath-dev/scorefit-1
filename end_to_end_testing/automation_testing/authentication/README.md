# ScoreFit — Authentication Automation Test Suite

This directory contains the Playwright End-to-End (E2E) automation suite for the **ScoreFit Authentication Module (Domain 01)**. It translates the Business Specification (`docs/business-specification/01-authentication.md`) and the QA Checklist (`end_to_end_testing/qa_checklist/01_authentication_checklist.md`) into structured, maintainable, and resilient automation tests.

---

## Directory Architecture

```
end_to_end_testing/automation_testing/authentication/
├── pages/                                # Page Object Models (POM)
│   ├── BasePage.js                       # Common navigation, loaders & resilient helpers
│   ├── LoginPage.js                      # Sign-In, Sign-Out, Forgot Password, Google Auth
│   ├── SignupPage.js                     # Registration, Terms, Conflict validations
│   └── AcceptInvitePage.js               # Staff Invite acceptance & Token verification
├── configs/
│   └── auth-test-config.js               # Centralized credentials, routes, error constants
├── positive-flow/                        # Happy path test cases (TC-AUTH-POS-01 .. 06)
│   ├── authentication-positive.spec.js
│   └── authentication-positive-documentation.md
├── negative-flow/                        # Error handling & guard cases (TC-AUTH-NEG-01 .. 05)
│   ├── authentication-negative.spec.js
│   └── authentication-negative-documentation.md
├── edge-flow/                            # Boundaries & concurrency (TC-AUTH-EDGE-01 .. 04)
│   ├── authentication-edge.spec.js
│   └── authentication-edge-documentation.md
└── README.md
```

---

## Complete Test Case Traceability Matrix

### 1. Positive Flow (Happy Path)
| Test Case ID | Title | Route | POM Component |
| :--- | :--- | :--- | :--- |
| `TC-AUTH-POS-01` | Valid Email/Password Sign-In | `/signin` | `LoginPage.signIn()` |
| `TC-AUTH-POS-02` | New User Sign-Up (No Tenant) | `/signup` | `SignupPage.signUp()` |
| `TC-AUTH-POS-03` | Accept Staff Invite | `/accept-invite` | `AcceptInvitePage.acceptInvite()` |
| `TC-AUTH-POS-04` | Send Password Reset Email | `/signin` | `LoginPage.requestPasswordReset()` |
| `TC-AUTH-POS-05` | Google Sign-In | `/signin` | `LoginPage.googleSignInButton` |
| `TC-AUTH-POS-06` | User Sign-Out | App Shell | `LoginPage.signOut()` |

### 2. Negative Flow (Error Handling)
| Test Case ID | Title | Route | Expected Result |
| :--- | :--- | :--- | :--- |
| `TC-AUTH-NEG-01` | Invalid Credentials | `/signin` | Displays `"Invalid email or password."` |
| `TC-AUTH-NEG-02` | Sign-Up Email Conflict | `/signup` | Displays `"An account with this email already exists."` |
| `TC-AUTH-NEG-03` | Accept Expired/Invalid Invite | `/accept-invite` | Returns `INVALID_INVITE` / `permission-denied` |
| `TC-AUTH-NEG-04` | Disabled User Account | `/signin` | Access blocked, shows `"User account disabled"` |
| `TC-AUTH-NEG-05` | Route Guarding (No Session) | `/members`, `/attendance` | Intercepted by `AuthGuard` → redirected to `/signin` |

### 3. Edge Flow (Boundaries & Concurrency)
| Test Case ID | Title | Route | Expected Result |
| :--- | :--- | :--- | :--- |
| `TC-AUTH-EDGE-01` | Live Permission Sync | App Shell | Token silently force-refreshes without logout |
| `TC-AUTH-EDGE-02` | Invite Rate Limiting | `/accept-invite` | Blocks on 7th rapid attempt (BR-13) |
| `TC-AUTH-EDGE-03` | Self-Service Deletion (No Tenant) | `/settings` | Deletion permitted for users without workspaces |
| `TC-AUTH-EDGE-04` | Prevent Deletion (Tenant Active) | `/settings` | Deletion blocked with `failed-precondition` |

---

## Running the Tests

### Run all Authentication tests:
```bash
npx playwright test end_to_end_testing/automation_testing/authentication
```

### Run specific flow:
```bash
# Positive Flow
npx playwright test end_to_end_testing/automation_testing/authentication/positive-flow

# Negative Flow
npx playwright test end_to_end_testing/automation_testing/authentication/negative-flow

# Edge Flow
npx playwright test end_to_end_testing/automation_testing/authentication/edge-flow
```

### Run in Playwright Interactive UI Mode:
```bash
npx playwright test end_to_end_testing/automation_testing/authentication --ui
```
