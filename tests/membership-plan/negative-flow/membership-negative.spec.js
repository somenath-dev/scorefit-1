const { test, expect } = require('@playwright/test');
const config = require('./membership-config.js');

test.describe('Membership Plan Negative E2E Flows', () => {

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

  test('TC-NEG-MEMBERSHIP-01: Missing Plan Name', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to Plans page...');
    await page.goto(config.urls.plans);
    await page.waitForTimeout(4000);

    console.log('Opening Add Plan modal...');
    const addPlanBtn = page.getByRole('button', { name: 'Add Plan', exact: true });
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(3000);

    console.log('Filling form details without name...');
    const planNameInput = page.locator("input[name='name']");
    await expect(planNameInput).toBeVisible({ timeout: 10000 });
    await planNameInput.fill(''); // Leave empty

    await page.locator("input[name='duration']").fill(config.validPlan.durationDays);
    await page.locator("input[name='price']").fill(config.validPlan.price);

    console.log('Attempting to save...');
    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();
    await page.waitForTimeout(3000);

    // Verify modal remains open
    await expect(saveBtn).toBeVisible();
    console.log('Verified TC-NEG-MEMBERSHIP-01: Missing Plan Name blocked successfully.');
  });

  test('TC-NEG-MEMBERSHIP-02: Zero or Negative Duration', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to Plans page...');
    await page.goto(config.urls.plans);
    await page.waitForTimeout(4000);

    console.log('Opening Add Plan modal...');
    const addPlanBtn = page.getByRole('button', { name: 'Add Plan', exact: true });
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(3000);

    console.log('Filling form details with negative duration...');
    const planNameInput = page.locator("input[name='name']");
    await expect(planNameInput).toBeVisible({ timeout: 10000 });
    await planNameInput.fill(config.validPlan.name + '-neg-duration');

    await page.locator("input[name='duration']").fill('-5');
    await page.locator("input[name='price']").fill(config.validPlan.price);

    console.log('Attempting to save...');
    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();
    await page.waitForTimeout(3000);

    // Verify modal remains open
    await expect(saveBtn).toBeVisible();
    console.log('Verified TC-NEG-MEMBERSHIP-02: Negative duration blocked successfully.');
  });

  test('TC-NEG-MEMBERSHIP-03: Negative Price', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to Plans page...');
    await page.goto(config.urls.plans);
    await page.waitForTimeout(4000);

    console.log('Opening Add Plan modal...');
    const addPlanBtn = page.getByRole('button', { name: 'Add Plan', exact: true });
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(3000);

    console.log('Filling form details with negative price...');
    const planNameInput = page.locator("input[name='name']");
    await expect(planNameInput).toBeVisible({ timeout: 10000 });
    await planNameInput.fill(config.validPlan.name + '-neg-price');

    await page.locator("input[name='duration']").fill(config.validPlan.durationDays);
    await page.locator("input[name='price']").fill('-100');

    console.log('Attempting to save...');
    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();
    await page.waitForTimeout(3000);

    // Verify modal remains open
    await expect(saveBtn).toBeVisible();
    console.log('Verified TC-NEG-MEMBERSHIP-03: Negative price blocked successfully.');
  });

  test('TC-NEG-MEMBERSHIP-04: Missing Duration or Price', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to Plans page...');
    await page.goto(config.urls.plans);
    await page.waitForTimeout(4000);

    console.log('Opening Add Plan modal...');
    const addPlanBtn = page.getByRole('button', { name: 'Add Plan', exact: true });
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(3000);

    console.log('Filling form details with empty duration...');
    const planNameInput = page.locator("input[name='name']");
    await expect(planNameInput).toBeVisible({ timeout: 10000 });
    await planNameInput.fill(config.validPlan.name + '-empty-fields');

    await page.locator("input[name='duration']").fill('');
    await page.locator("input[name='price']").fill(config.validPlan.price);

    console.log('Attempting to save...');
    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();
    await page.waitForTimeout(3000);

    // Verify modal remains open
    await expect(saveBtn).toBeVisible();
    console.log('Verified TC-NEG-MEMBERSHIP-04: Missing duration blocked successfully.');
  });

});
