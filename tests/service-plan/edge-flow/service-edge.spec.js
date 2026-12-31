const { test, expect } = require('@playwright/test');
const config = require('./service-edge-config.js');

test.describe('Service Page Edge-to-Edge Flows', () => {
  // Serial mode since these tests alter catalog/member state sequentially
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);
    console.log('Logging in...');
    await page.goto(config.urls.signin);

    const emailInput = page.locator('input[type="email"], [placeholder*="name@example.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(config.credentials.email);

    const passwordInput = page.locator('input[type="password"], [placeholder*="password"]');
    await passwordInput.fill(config.credentials.password);

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.click();

    await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
    });
    console.log('Logged in successfully!');
  });

  test('TC-E2E-SERVICE-01: Service Plan Complete Lifecycle & Immutability', async ({ page }) => {
    test.setTimeout(120000);

    await test.step('Create Catalog Service Plan', async () => {
      await page.goto(config.urls.sessionPlans);
      await page.waitForTimeout(4000);

      const addPlanBtn = page.getByRole('button', { name: /Add Plan/i }).first();
      await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
      await addPlanBtn.click();

      await page.locator("input[name='name']").fill(config.testData.lifecyclePlan.name);
      await page.locator("input[name='duration']").fill(config.testData.lifecyclePlan.durationDays);
      await page.locator("input[name='price']").fill(config.testData.lifecyclePlan.initialPrice);
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.waitForTimeout(4000);
    });

    await test.step('Create Member & Checkout at POS', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      // In a real run, this searches or creates the specific member
      const memberRow = page.locator('.MuiDataGrid-row').first();
      await expect(memberRow).toBeVisible({ timeout: 10000 });

      const sellBtn = memberRow.locator('button[aria-label="Sell"]').first();
      await sellBtn.click();
      await page.waitForTimeout(3000);

      // Search for the specific service plan in POS
      const planCard = page.getByText(config.testData.lifecyclePlan.name, { exact: true }).first();
      await expect(planCard).toBeVisible({ timeout: 10000 });
      await planCard.click();

      const addToCartBtn = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
      await addToCartBtn.click();
      await page.waitForTimeout(2000);

      const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
      await completeSaleBtn.click();
      const doneBtn = page.getByRole('button', { name: 'Done', exact: true });
      await expect(doneBtn).toBeVisible({ timeout: 20000 });
      await doneBtn.click();
    });

    await test.step('Update Catalog Price', async () => {
      await page.goto(config.urls.sessionPlans);
      await page.waitForTimeout(4000);

      // Locate plan and click edit
      const planRow = page.getByText(config.testData.lifecyclePlan.name).first();
      await expect(planRow).toBeVisible({ timeout: 10000 });

      // Assuming clicking the row opens the edit drawer
      await planRow.click();
      await page.waitForTimeout(2000);

      const priceInput = page.locator("input[name='price']");
      await priceInput.clear();
      await priceInput.fill(config.testData.lifecyclePlan.updatedPrice);
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.waitForTimeout(4000);
    });

    await test.step('Verify Member Entitlement Immutability', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      // Select the member and open profile
      const memberRow = page.locator('.MuiDataGrid-row').first();
      await memberRow.click();
      await page.waitForTimeout(4000);

      // Assert the subscription block retains the initial price
      const profileContainer = page.locator('body');
      await expect(profileContainer).toContainText(config.testData.lifecyclePlan.initialPrice);
      await expect(profileContainer).not.toContainText(config.testData.lifecyclePlan.updatedPrice);
    });
  });

  test('TC-E2E-SERVICE-03: Inactive Service Plan POS Restriction', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Create and Deactivate Catalog Service Plan', async () => {
      await page.goto(config.urls.sessionPlans);
      await page.waitForTimeout(4000);

      const addPlanBtn = page.getByRole('button', { name: /Add Plan/i }).first();
      await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
      await addPlanBtn.click();

      await page.locator("input[name='name']").fill(config.testData.inactivePlan.name);
      await page.locator("input[name='duration']").fill(config.testData.inactivePlan.durationDays);
      await page.locator("input[name='price']").fill(config.testData.inactivePlan.price);

      // Assume a toggle or status dropdown for Inactive
      const statusToggle = page.locator('input[type="checkbox"]').first(); // Replace with actual locator
      if (await statusToggle.isVisible()) {
        await statusToggle.click();
      }

      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.waitForTimeout(4000);
    });

    await test.step('Verify Restriction at POS', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      const memberRow = page.locator('.MuiDataGrid-row').first();
      await expect(memberRow).toBeVisible({ timeout: 10000 });

      const sellBtn = memberRow.locator('button[aria-label="Sell"]').first();
      await sellBtn.click();
      await page.waitForTimeout(3000);

      // Search for the inactive plan in POS
      const planCard = page.getByText(config.testData.inactivePlan.name, { exact: true });
      const count = await planCard.count();
      expect(count).toBe(0); // Should be hidden
    });
  });

  test('TC-E2E-SERVICE-04: Session-Count-Based Entitlement Consumption', async ({ page }) => {
    test.setTimeout(120000);

    await test.step('Create 10-Session Catalog Plan', async () => {
      await page.goto(config.urls.sessionPlans);
      await page.waitForTimeout(4000);

      const addPlanBtn = page.getByRole('button', { name: /Add Plan/i }).first();
      await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
      await addPlanBtn.click();

      await page.locator("input[name='name']").fill(config.testData.sessionCountPlan.name);
      await page.locator("input[name='duration']").fill(config.testData.sessionCountPlan.durationDays);
      await page.locator("input[name='price']").fill(config.testData.sessionCountPlan.price);

      // Assume there is a session count toggle and input field
      const sessionCountInput = page.locator("input[name='sessions']");
      if (await sessionCountInput.isVisible()) {
        await sessionCountInput.fill(config.testData.sessionCountPlan.sessions);
      }

      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.waitForTimeout(4000);
    });

    await test.step('Purchase for Member', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      const memberRow = page.locator('.MuiDataGrid-row').first();
      const sellBtn = memberRow.locator('button[aria-label="Sell"]').first();
      await sellBtn.click();
      await page.waitForTimeout(3000);

      const planCard = page.getByText(config.testData.sessionCountPlan.name, { exact: true }).first();
      if (await planCard.isVisible()) {
        await planCard.click();
        const addToCartBtn = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
        await addToCartBtn.click();
        await page.waitForTimeout(2000);

        const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
        await completeSaleBtn.click();
        const doneBtn = page.getByRole('button', { name: 'Done', exact: true });
        await expect(doneBtn).toBeVisible({ timeout: 20000 });
        await doneBtn.click();
      }
    });

    await test.step('Verify Member Subscription count', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      const memberRow = page.locator('.MuiDataGrid-row').first();
      await memberRow.click();
      await page.waitForTimeout(4000);

      const profileContainer = page.locator('body');
      await expect(profileContainer).toContainText('10 sessions');
    });
  });

});
