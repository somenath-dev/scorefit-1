const { test, expect } = require('@playwright/test');
const config = require('./membership-edge-config.js');

test.describe('Membership Plan Edge E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);

    // Sign In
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

    await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
    });
    console.log('Logged in successfully!');
  });

  test('TC-EDGE-MEMBERSHIP-01: Special Characters & Long Strings in Plan Name', async ({ page }) => {
    test.setTimeout(90000);
    const plan = config.testData.specialCharsPlan;

    await test.step('Navigate to plans and click Add Plan', async () => {
      await page.goto(config.urls.plans);
      await page.waitForTimeout(4000);
      const addPlanBtn = page.getByRole('button', { name: 'Add Plan', exact: true });
      await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
      await addPlanBtn.click();
      await page.waitForTimeout(3000);
    });

    await test.step('Fill plan details with special characters', async () => {
      await page.locator("input[name='name']").fill(plan.name);
      await page.locator("input[name='duration']").fill(plan.durationDays);
      await page.locator("input[name='price']").fill(plan.price);
    });

    await test.step('Save and verify in list', async () => {
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.waitForTimeout(4000);

      const planInList = page.getByText(plan.name).first();
      await expect(planInList).toBeVisible({ timeout: 15000 });
    });
  });

  test('TC-EDGE-MEMBERSHIP-02: Decimal Value for Price', async ({ page }) => {
    test.setTimeout(90000);
    const plan = config.testData.decimalPricePlan;

    await test.step('Navigate to plans and click Add Plan', async () => {
      await page.goto(config.urls.plans);
      await page.waitForTimeout(4000);
      const addPlanBtn = page.getByRole('button', { name: 'Add Plan', exact: true });
      await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
      await addPlanBtn.click();
      await page.waitForTimeout(3000);
    });

    await test.step('Fill plan details with decimal price', async () => {
      await page.locator("input[name='name']").fill(plan.name);
      await page.locator("input[name='duration']").fill(plan.durationDays);
      await page.locator("input[name='price']").fill(plan.price);
    });

    await test.step('Save and verify in list', async () => {
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.waitForTimeout(4000);

      const planInList = page.getByText(plan.name).first();
      await expect(planInList).toBeVisible({ timeout: 15000 });
      const decimalPrice = page.getByText(plan.price).first();
      await expect(decimalPrice).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-EDGE-MEMBERSHIP-03: Minimum Boundary Values (1 Unit)', async ({ page }) => {
    test.setTimeout(90000);
    const plan = config.testData.minimumBoundaryPlan;

    await test.step('Navigate to plans and click Add Plan', async () => {
      await page.goto(config.urls.plans);
      await page.waitForTimeout(4000);
      const addPlanBtn = page.getByRole('button', { name: 'Add Plan', exact: true });
      await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
      await addPlanBtn.click();
      await page.waitForTimeout(3000);
    });

    await test.step('Fill plan details with minimum values', async () => {
      await page.locator("input[name='name']").fill(plan.name);
      await page.locator("input[name='duration']").fill(plan.durationDays);
      await page.locator("input[name='price']").fill(plan.price);
    });

    await test.step('Save and verify in list', async () => {
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.waitForTimeout(4000);

      const planInList = page.getByText(plan.name).first();
      await expect(planInList).toBeVisible({ timeout: 15000 });
    });
  });

});
