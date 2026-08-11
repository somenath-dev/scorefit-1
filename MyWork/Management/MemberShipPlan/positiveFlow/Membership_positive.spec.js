const { test, expect } = require('@playwright/test');
const config = require('./Membership_config.js');

test.describe('Membership Plan Positive E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    // Set a higher timeout for live site network operations
    test.setTimeout(90000);

    // 1. Sign In
    console.log('Logging in...');
    await page.goto(config.urls.signin);

    const emailInput = page.locator('[placeholder*="info@fitzo.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(config.credentials.email);

    const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
    await passwordInput.fill(config.credentials.password);

    const keepSignedIn = page.locator('input[type="checkbox"], label:has-text("Keep me signed in")');
    if (await keepSignedIn.count() > 0) {
      await keepSignedIn.first().check({ force: true }).catch(() => { });
    }

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.click();

    // Wait for redirection
    await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
    });
    console.log('Logged in successfully!');
  });

  test('TC-POS-MEMBERSHIP-01: Create and Verify Membership Plan', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to Plans page...');
    await page.goto(config.urls.plans);
    await page.waitForTimeout(4000);

    console.log('Clicking Add Plan...');
    const addPlanBtn = page.getByRole('button', { name: 'Add Plan', exact: true });
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(3000);

    console.log('Filling out Membership Plan form details...');
    const planNameInput = page.locator("input[name='name']");
    await expect(planNameInput).toBeVisible({ timeout: 10000 });
    await planNameInput.fill(config.plan.name);

    await page.locator("input[name='duration']").fill(config.plan.durationDays);
    await page.locator("input[name='price']").fill(config.plan.price);

    console.log('Saving the Membership Plan...');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForTimeout(4000);

    // Verify it is in the list
    console.log(`Verifying membership plan in list: ${config.plan.name}`);
    const planInList = page.getByText(config.plan.name);
    await expect(planInList).toBeVisible({ timeout: 15000 });
    console.log('Membership Plan created and verified successfully!');
  });

});
