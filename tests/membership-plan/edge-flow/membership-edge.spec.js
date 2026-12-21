const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { test, expect } = require('@playwright/test');

const envExamplePath = path.resolve(__dirname, '../../../.env.example');
if (!fs.existsSync(envExamplePath)) {
  throw new Error(`Missing env file: ${envExamplePath}`);
}

const exampleEnv = dotenv.parse(fs.readFileSync(envExamplePath, 'utf8'));
const baseUrl = (exampleEnv.BASE_URL || 'https://scorefit-dev.web.app').replace(/\/+$/, '');
const email = exampleEnv.SCOREFIT_EMAIL;
const password = exampleEnv.SCOREFIT_PASSWORD;

if (!email || !password) {
  throw new Error(`Missing SCOREFIT_EMAIL or SCOREFIT_PASSWORD in ${envExamplePath}.`);
}

const testData = {
  specialCharsPlan: {
    name: 'VIP Gold Plan & Cardio - Promo (2026!) @Special$',
    durationDays: '30',
    price: '500',
  },
  decimalPricePlan: {
    name: 'Decimal Pricing Plan',
    durationDays: '30',
    price: '1250.75',
  },
  minimumBoundaryPlan: {
    name: 'Minimum Boundary Plan',
    durationDays: '1',
    price: '1',
  },
};

test.describe('Membership Plan Edge E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);

    // Sign In
    console.log('Logging in...');
    await page.goto(`${baseUrl}/signin`);

    const emailInput = page.locator('[placeholder*="name@example.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(email);

    const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
    await passwordInput.fill(password);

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
    const plan = testData.specialCharsPlan;

    await test.step('Navigate to plans and click Add Plan', async () => {
      await page.goto(`${baseUrl}/plans`);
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
    const plan = testData.decimalPricePlan;

    await test.step('Navigate to plans and click Add Plan', async () => {
      await page.goto(`${baseUrl}/plans`);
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
    const plan = testData.minimumBoundaryPlan;

    await test.step('Navigate to plans and click Add Plan', async () => {
      await page.goto(`${baseUrl}/plans`);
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
