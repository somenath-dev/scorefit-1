# 01 — Authentication Manual & Automation QA Checklist

This checklist translates the ScoreFit Authentication business specification (`docs/business-specification/01-authentication.md`) into executable manual testing steps and Playwright automation guidelines.

## 1. Positive Flow Checklist (Happy Path)

**Goal:** Verify standard authentication flows work correctly for valid users.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-POS-01` | Valid Email/Password Sign-In | User exists with an active tenant. | 1. Go to `/signin`<br>2. Enter valid email & password<br>3. Click "Sign In" | User successfully logs in and is redirected to the CRM shell (`/`). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-POS-02` | New User Sign-Up (No Tenant) | Email does not exist in Auth. | 1. Go to `/signup`<br>2. Enter valid email, password, confirm password<br>3. Accept Terms<br>4. Click "Sign Up" | Firebase account created. User is redirected to `/pricing` to create a workspace. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-POS-03` | Accept Staff Invite | Valid `inviteId`, `token`, and `email` exist in DB. | 1. Go to `/accept-invite?inviteId=...`<br>2. Enter matching email & new password<br>3. Submit | Account created with claims. User redirected to `/` logged in as staff. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-POS-04` | Send Password Reset Email | User exists. | 1. Go to `/signin`<br>2. Click "Forgot Password"<br>3. Enter email & submit | Success message shown. Reset email dispatched by Firebase. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-POS-05` | Google Sign-In | Valid Google Account. | 1. Go to `/signin`<br>2. Click "Continue with Google" | Pop-up completes. User is signed in and routed based on tenant status. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-POS-06` | User Sign-Out | User is signed in. | 1. Click Profile icon<br>2. Click "Sign Out" | Session cleared in memory. Redirected to `/signin`. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 2. Negative Flow Checklist (Error Handling)

**Goal:** Verify the system properly blocks invalid access and provides helpful feedback.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-NEG-01` | Invalid Credentials | User exists. | 1. Go to `/signin`<br>2. Enter wrong password<br>3. Click "Sign In" | Shows: "Invalid email or password." | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-NEG-02` | Sign-Up Email Conflict | Email already exists in Firebase. | 1. Go to `/signup`<br>2. Enter existing email<br>3. Submit | Shows: "An account with this email already exists." | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-NEG-03` | Accept Expired/Invalid Invite | Invite `expiresAt` passed or revoked. | 1. Go to `/accept-invite?...`<br>2. Fill details<br>3. Submit | Shows: "permission-denied" or "INVALID_INVITE" error. Account not created. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-NEG-04` | Disabled User Account | User `status` is `Inactive` or disabled. | 1. Go to `/signin`<br>2. Enter valid credentials | Shows: "User account disabled" and offers a Sign-Out button. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-NEG-05` | Route Guarding (No Session) | Anonymous user. | 1. Navigate directly to `/` or `/attendance` | Intercepted by `AuthGuard`. Redirected to `/signin`. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 3. Edge Case Checklist (Boundaries & Concurrency)

**Goal:** Verify complex, cross-cutting rules and state recoveries.

| Test Case ID | Scenario | Pre-conditions | Execution Steps | Expected Result | Manual Check [ ] | Automation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-EDGE-01` | Live Permission Sync | User is signed in. | 1. Admin changes user's role from another browser.<br>2. User navigates app. | Token silently force-refreshes (`claimsUpdatedAt` listener). New permissions apply without re-login. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-EDGE-02` | Invite Rate Limiting | Valid invite. | 1. Submit incorrect password on `/accept-invite` 7 times within 60s. | At the 7th attempt, a 5-minute cooldown is enforced (blocked). | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-EDGE-03` | Self-Service Deletion | User signed in but has NO tenant. | 1. Go to Account Settings<br>2. Click Delete Account | Account deleted from Firestore and Firebase Auth. Redirect to `/signin`. | `[ ] Pass` `[ ] Fail` | `Pending` |
| `TC-AUTH-EDGE-04` | Prevent Deletion (Tenant Active) | User signed in WITH an active tenant. | 1. Go to Account Settings<br>2. Attempt deletion | Server returns `failed-precondition`. Deletion blocked. | `[ ] Pass` `[ ] Fail` | `Pending` |

---

## 4. Playwright Automation Guidelines: Authentication

When writing the `01_authentication.spec.js` file, strictly adhere to these module-specific rules:

1. **Page Object Models:** 
   - Create `LoginPage.js`, `SignupPage.js`, and `AcceptInvitePage.js`.
   - Use `page.getByLabel('Email')`, `page.getByRole('button', { name: 'Sign In' })` for interactions.
2. **Session Mocking & Speed:** 
   - Do NOT run the UI sign-in flow before every single test in the whole suite. For downstream tests, use Playwright's `browserContext.storageState` to save and reuse an authenticated session.
3. **Validating Claims (Edge-01):** 
   - To test Live Permission Sync, you must use a background API call (or Firebase Admin SDK script) to update the `claimsUpdatedAt` field in Firestore during the test, then assert that the UI reacts (e.g., a menu item disappears).
4. **Rate Limit Testing (Edge-02):** 
   - Test `TC-AUTH-EDGE-02` will be slow if it waits 60s. Use Playwright's API request context to hit the `verifyInvite` Cloud Function rapidly, assert the 429/permission-denied response, and clean up.
5. **Google Sign-In (Pos-05):** 
   - True Google OAuth popups are notoriously flaky in Playwright. Mock the Firebase Auth `signInWithPopup` response using `page.route()` to simulate a successful federated login.
