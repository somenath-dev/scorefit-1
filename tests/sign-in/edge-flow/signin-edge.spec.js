const { test, expect } = require('@playwright/test');
const config = require('./signin-edge-config.js');

test.describe('Sign-In Page Edge E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    test.setTimeout(60000);
    // Clear cookies/storage before each sign in test to ensure a clean state
    await page.context().clearCookies();
    await page.goto(config.urls.signin);
  });

  test('TC-EDGE-SIGNIN-01: Rapid Double Click Sign In', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Fill in valid credentials', async () => {
      const emailInput = page.locator('input[type="email"], [placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(config.credentials.email);

      const passwordInput = page.locator('input[type="password"], [placeholder*="password"]');
      await passwordInput.fill(config.credentials.password);
    });

    await test.step('Rapidly click Sign In', async () => {
      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await expect(signInButton).toBeVisible();

      // Double click rapidly
      await signInButton.click();
      await signInButton.click().catch(() => {}); // Catch in case it gets disabled immediately

      // Assert successful redirection to dashboard/members without duplicate session crashes
      await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
        await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
      });
      expect(page.url()).not.toContain('signin');
    });
  });

  test('TC-EDGE-SIGNIN-02: Extreme Input Length', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Fill in excessively long strings', async () => {
      const emailInput = page.locator('input[type="email"], [placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(config.testData.longString);

      const passwordInput = page.locator('input[type="password"], [placeholder*="password"]');
      await passwordInput.fill(config.testData.longString);
    });

    await test.step('Attempt Sign In and verify UI stability', async () => {
      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await signInButton.click();
      
      // Wait to verify standard validation or rejection without crash
      await page.waitForTimeout(3000);
      
      const errorMsg = page.getByText(/Invalid|required|format|error/i).first();
      const stillOnSignIn = page.url().includes('signin');
      
      // Either we caught an error message or we are safely still on the signin page
      const hasError = await errorMsg.isVisible().catch(() => false);
      expect(stillOnSignIn).toBeTruthy();
    });
  });

  test('TC-EDGE-SIGNIN-03: Whitespace Inputs', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Fill in pure whitespace strings', async () => {
      const emailInput = page.locator('input[type="email"], [placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(config.testData.whitespaceString);

      const passwordInput = page.locator('input[type="password"], [placeholder*="password"]');
      await passwordInput.fill(config.testData.whitespaceString);
    });

    await test.step('Attempt Sign In and verify validation', async () => {
      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await signInButton.click();
      
      // Validation should block it
      await page.waitForTimeout(3000);
      
      const errorMsg = page.getByText(/required|Invalid/i).first();
      const stillOnSignIn = page.url().includes('signin');
      
      expect(stillOnSignIn).toBeTruthy();
    });
  });

  test('TC-EDGE-SIGNIN-04: Rapid Checkbox Toggling', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Fill in valid credentials', async () => {
      const emailInput = page.locator('input[type="email"], [placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(config.credentials.email);

      const passwordInput = page.locator('input[type="password"], [placeholder*="password"]');
      await passwordInput.fill(config.credentials.password);
    });

    await test.step('Rapidly toggle checkbox', async () => {
      const keepSignedIn = page.locator('input[type="checkbox"], label:has-text("Keep me signed in")').first();
      if (await keepSignedIn.isVisible()) {
        for (let i = 0; i < 10; i++) {
          await keepSignedIn.click({ force: true }).catch(() => {});
        }
      }
    });

    await test.step('Sign In successfully', async () => {
      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await signInButton.click();

      // Assert successful redirection
      await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
        await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
      });
      expect(page.url()).not.toContain('signin');
    });
  });

});
