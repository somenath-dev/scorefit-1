const { test, expect } = require('@playwright/test');
const config = require('./service-config.js');

test.describe('Service Page Negative E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);

    // 1. Sign In
    console.log('Logging in...');
    await page.goto(config.urls.signin);

    const emailInput = page.locator('[placeholder*="name@example.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(config.credentials.email);

    const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
    await passwordInput.fill(config.credentials.password);

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.click();

    await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
    });
    console.log('Logged in successfully!');

    // 2. Navigate to Service Plans
    await page.goto(config.urls.servicePlans);
    await page.waitForTimeout(4000);
  });

  test('TC-NEG-SERVICE-01: Missing Service Name', async ({ page }) => {
    console.log('Running TC-NEG-SERVICE-01...');
    const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(2000);

    // Fill validity and price, but leave name empty
    await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(config.servicePlan.validValidity);
    await page.getByRole('spinbutton', { name: 'Price' }).fill(config.servicePlan.validPrice);

    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();

    // Verify service name validation message
    const errorMsg = page.locator('text="Service name is required"').or(page.locator('text="Name is required"'));
    await expect(errorMsg).toBeVisible({ timeout: 5000 }).catch(async () => {
      const nameInput = page.getByRole('textbox', { name: 'Service name' });
      const validity = await nameInput.evaluate(el => el.validity.valid);
      expect(validity).toBe(false);
    });
    console.log('TC-NEG-SERVICE-01 passed validation verification.');
  });

  test('TC-NEG-SERVICE-02: Zero or Negative Validity', async ({ page }) => {
    console.log('Running TC-NEG-SERVICE-02...');
    const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(2000);

    // Fill valid name, valid price, but zero validity
    const serviceNameInput = page.getByRole('textbox', { name: 'Service name' });
    await serviceNameInput.fill(config.servicePlan.validName);
    await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(config.servicePlan.invalidZeroValidity);
    await page.getByRole('spinbutton', { name: 'Price' }).fill(config.servicePlan.validPrice);

    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();

    // Verify validity validation error
    const errorMsg = page.locator('text="Validity must be at least 1 day"').or(page.locator('text="must be at least 1"'));
    await expect(errorMsg).toBeVisible({ timeout: 5000 }).catch(async () => {
      const validityInput = page.getByRole('spinbutton', { name: 'Validity (days)' });
      const validity = await validityInput.evaluate(el => el.validity.valid);
      expect(validity).toBe(false);
    });
    console.log('TC-NEG-SERVICE-02 passed validation verification.');
  });

  test('TC-NEG-SERVICE-03: Negative Price', async ({ page }) => {
    console.log('Running TC-NEG-SERVICE-03...');
    const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(2000);

    // Fill valid name, valid validity, but negative price
    const serviceNameInput = page.getByRole('textbox', { name: 'Service name' });
    await serviceNameInput.fill(config.servicePlan.validName);
    await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(config.servicePlan.validValidity);
    await page.getByRole('spinbutton', { name: 'Price' }).fill(config.servicePlan.invalidNegativePrice);

    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();

    // Verify price validation error
    const errorMsg = page.locator('text="Price must be non-negative"').or(page.locator('text="must be greater than or equal to 0"'));
    await expect(errorMsg).toBeVisible({ timeout: 5000 }).catch(async () => {
      const priceInput = page.getByRole('spinbutton', { name: 'Price' });
      const validity = await priceInput.evaluate(el => el.validity.valid);
      expect(validity).toBe(false);
    });
    console.log('TC-NEG-SERVICE-03 passed validation verification.');
  });

  test('TC-NEG-SERVICE-04: Missing Session Count when Enabled', async ({ page }) => {
    console.log('Running TC-NEG-SERVICE-04...');
    const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(2000);

    // Fill valid name, valid validity, valid price
    const serviceNameInput = page.getByRole('textbox', { name: 'Service name' });
    await serviceNameInput.fill(config.servicePlan.validName);
    await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(config.servicePlan.validValidity);
    await page.getByRole('spinbutton', { name: 'Price' }).fill(config.servicePlan.validPrice);

    // Toggle Include Sessions ON
    const includeSessionsSwitch = page.locator('button[role="switch"], input[type="checkbox"]');
    if (await includeSessionsSwitch.count() > 0) {
      const isChecked = await includeSessionsSwitch.first().getAttribute('aria-checked') || await includeSessionsSwitch.first().evaluate(el => el.checked);
      if (!isChecked || isChecked === 'false') {
        const includeSessionsLabel = page.locator('label:has-text("Include sessions"), text="Include sessions"');
        if (await includeSessionsLabel.count() > 0) {
          await includeSessionsLabel.first().click().catch(() => {});
        } else {
          await includeSessionsSwitch.first().click().catch(() => {});
        }
        await page.waitForTimeout(1000);
      }
    }

    // Set sessions to empty or invalid
    const sessionsInput = page.getByRole('spinbutton', { name: 'Number of sessions' }).or(page.locator('input[name="numberOfClasses"], input[placeholder*="Sessions"], input[type="number"]')).last();
    await expect(sessionsInput).toBeVisible({ timeout: 5000 });
    await sessionsInput.fill(config.servicePlan.invalidSessionsCount);

    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();

    // Verify session count validation error
    const errorMsg = page.locator('text="Number of sessions must be at least 1"').or(page.locator('text="must be at least 1"'));
    await expect(errorMsg).toBeVisible({ timeout: 5000 }).catch(async () => {
      const validity = await sessionsInput.evaluate(el => el.validity.valid);
      expect(validity).toBe(false);
    });
    console.log('TC-NEG-SERVICE-04 passed validation verification.');
  });

});
