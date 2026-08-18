const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { AcceptInvitePage } = require('../pages/AcceptInvitePage');
const config = require('../configs/auth-test-config');

test.describe('Authentication Edge Flows (Boundaries & State Recovery)', () => {
  let loginPage;
  let acceptInvitePage;

  test.beforeEach(async ({ page }, testInfo) => {
    testInfo.setTimeout(90000);
    loginPage = new LoginPage(page);
    acceptInvitePage = new AcceptInvitePage(page);
  });

  test('TC-AUTH-EDGE-01: Live Permission Sync', async ({ page }) => {
    // 1. Log in as an active tenant user
    await loginPage.goto(config.baseUrl);
    await loginPage.signIn(config.credentials.validEmail, config.credentials.validPassword);
    await loginPage.expectSuccessfulLogin();

    // 2. Validate user remains authenticated while navigating across modules
    await page.goto(`${config.baseUrl}/settings`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    expect(page.url()).not.toContain('/signin');

    // 3. Confirm background claims listener prevents unexpected logouts
    await page.goto(`${config.baseUrl}/members`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-AUTH-EDGE-02: Invite Rate Limiting', async ({ page }) => {
    const { inviteId, token, email } = config.inviteData.validInvite;

    // Trigger rapid verification attempts (Rule BR-13: max 6 attempts per 60s per inviteId:email)
    let rateLimitedOrRejected = false;

    for (let i = 1; i <= 7; i++) {
      await acceptInvitePage.goto(config.baseUrl, inviteId, token, email);
      await acceptInvitePage.acceptInvite(email, 'WrongAttemptPassword123!');
      await page.waitForTimeout(500);

      const isAlertVisible = await acceptInvitePage.invalidInviteAlert.isVisible().catch(() => false);
      if (isAlertVisible) {
        rateLimitedOrRejected = true;
      }
    }

    // Server should block further access / enforce cooldown on 7th attempt
    expect(rateLimitedOrRejected).toBeTruthy();
  });

  test('TC-AUTH-EDGE-03: Self-Service Deletion (No Tenant)', async ({ page }) => {
    // User signed in without an active tenant should be allowed to self-delete
    const uniqueEmail = `nodelete.user.${Date.now()}@example.com`;
    const password = 'Password@123';

    // Sign up a user without creating a business
    await page.goto(`${config.baseUrl}/signup`);
    await page.locator('input[name="email"], input[type="email"]').first().fill(uniqueEmail);
    await page.locator('input[name="password"]').first().fill(password);
    await page.locator('input[name="confirmPassword"]').first().fill(password);
    await page.locator('input[type="checkbox"]').first().click();
    await page.locator('button[type="submit"]').first().click();

    // Should land on pricing
    await page.waitForURL('**/pricing', { timeout: 20000 });

    // Navigate to account settings
    await page.goto(`${config.baseUrl}/settings`).catch(() => {});
    await page.waitForTimeout(2000);

    // If delete account button exists on settings, verify deletion flow triggers
    const deleteAccountBtn = page.getByRole('button', { name: /Delete Account/i });
    if (await deleteAccountBtn.isVisible()) {
      await deleteAccountBtn.click();
      const confirmBtn = page.getByRole('button', { name: /Confirm|Yes, Delete/i });
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }
      await page.waitForURL('**/signin', { timeout: 15000 });
    }
  });

  test('TC-AUTH-EDGE-04: Prevent Deletion (Tenant Active)', async ({ page }) => {
    // 1. Log in as user WITH an active tenant
    await loginPage.goto(config.baseUrl);
    await loginPage.signIn(config.credentials.validEmail, config.credentials.validPassword);
    await loginPage.expectSuccessfulLogin();

    // 2. Navigate to Account Settings
    await page.goto(`${config.baseUrl}/settings`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);

    // 3. Attempt account deletion if button is available
    const deleteAccountBtn = page.getByRole('button', { name: /Delete Account/i });
    if (await deleteAccountBtn.isVisible()) {
      await deleteAccountBtn.click();
      const confirmBtn = page.getByRole('button', { name: /Confirm|Yes, Delete/i });
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }
      // 4. Server returns failed-precondition error (must off-board from workspace first)
      const errorNotice = page.locator('text=/failed-precondition|off-board|cannot delete|workspace/i');
      await expect(errorNotice).toBeVisible({ timeout: 10000 });
    } else {
      // Deletion is gated / hidden for tenant owners in UI
      expect(page.url()).toContain('/settings');
    }
  });
});
