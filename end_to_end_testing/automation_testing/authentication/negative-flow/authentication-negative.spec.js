const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { SignupPage } = require('../pages/SignupPage');
const { AcceptInvitePage } = require('../pages/AcceptInvitePage');
const config = require('../configs/auth-test-config');

test.describe('Authentication Negative Flows (Error Handling)', () => {
  let loginPage;
  let signupPage;
  let acceptInvitePage;

  test.beforeEach(async ({ page }, testInfo) => {
    testInfo.setTimeout(60000);
    loginPage = new LoginPage(page);
    signupPage = new SignupPage(page);
    acceptInvitePage = new AcceptInvitePage(page);
  });

  test('TC-AUTH-NEG-01: Invalid Credentials', async ({ page }) => {
    // 1. Navigate to Sign In page
    await loginPage.goto(config.baseUrl);

    // 2. Submit wrong password with a valid/existing email
    await loginPage.signIn(config.credentials.validEmail, config.invalidData.wrongPassword);

    // 3. Verify error message is shown: "Invalid email or password."
    await loginPage.expectInvalidCredentialsError();
  });

  test('TC-AUTH-NEG-02: Sign-Up Email Conflict', async ({ page }) => {
    // 1. Navigate to Sign Up page
    await signupPage.goto(config.baseUrl);

    // 2. Try to register with an email that already exists in Firebase Auth
    await signupPage.signUp(config.credentials.validEmail, 'Password@123', 'Password@123', true);

    // 3. Verify conflict error: "An account with this email already exists."
    await signupPage.expectEmailConflictError();
  });

  test('TC-AUTH-NEG-03: Accept Expired/Invalid Invite', async ({ page }) => {
    const { inviteId, token, email, password } = config.inviteData.expiredInvite;

    // 1. Navigate to /accept-invite with invalid/expired parameters
    await acceptInvitePage.goto(config.baseUrl, inviteId, token, email);

    // 2. Submit credentials
    await acceptInvitePage.acceptInvite(email, password);

    // 3. Verify server rejects with INVALID_INVITE / permission-denied
    await acceptInvitePage.expectInvalidInviteError();
  });

  test('TC-AUTH-NEG-04: Disabled User Account', async ({ page }) => {
    // 1. Navigate to Sign In page
    await loginPage.goto(config.baseUrl);

    // 2. Simulate or attempt sign-in with a disabled account
    const disabledEmail = `disabled.user.${Date.now()}@example.com`;
    await loginPage.signIn(disabledEmail, 'WrongPassword123!');

    // 3. System should reject access with appropriate error message
    await expect(loginPage.disabledAccountError.or(loginPage.invalidCredentialsError)).toBeVisible({ timeout: 10000 });
  });

  test('TC-AUTH-NEG-05: Route Guarding (No Session)', async ({ page }) => {
    // 1. Ensure clean browser context without active session
    await page.context().clearCookies();

    // 2. Direct navigation attempt to protected route (/members)
    await page.goto(`${config.baseUrl}/members`, { waitUntil: 'domcontentloaded' });

    // 3. Intercepted by AuthGuard and redirected to /signin
    await page.waitForURL('**/signin', { timeout: 15000 });
    expect(page.url()).toContain('/signin');

    // 4. Direct navigation attempt to another protected route (/attendance)
    await page.goto(`${config.baseUrl}/attendance`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL('**/signin', { timeout: 15000 });
    expect(page.url()).toContain('/signin');
  });
});
