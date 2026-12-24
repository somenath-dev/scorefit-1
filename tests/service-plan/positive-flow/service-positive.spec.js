const { test, expect } = require('@playwright/test');
const config = require('./service-config.js');

test.describe('Service Plan Positive E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    // Set a higher timeout for live site network operations
    test.setTimeout(90000);

    // 1. Sign In
    console.log('Logging in...');
    await page.goto(config.urls.signin);

    const emailInput = page.locator('[placeholder*="name@example.com"]');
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

  test('TC-POS-SERVICE-01: Create Validity-Only Service Plan', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to Service Plans page...');
    await page.goto(config.urls.servicePlans);
    await page.waitForTimeout(4000);

    console.log('Clicking Add Service...');
    const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(3000);

    console.log('Filling out Validity-Only Service Plan form details...');
    const serviceNameInput = page.getByRole('textbox', { name: 'Service name' });
    await expect(serviceNameInput).toBeVisible({ timeout: 10000 });
    await serviceNameInput.fill(config.servicePlan1.name);

    await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(config.servicePlan1.durationDays);
    await page.getByRole('spinbutton', { name: 'Price' }).fill(config.servicePlan1.price);

    // Membership required -> Not Required
    await page.getByRole('combobox', { name: 'Membership required to purchase' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.servicePlan1.membershipRequired}$`, 'i') }).first().click();

    // Gym access while active -> Grant access during service
    await page.getByRole('combobox', { name: 'Gym access while active' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.servicePlan1.gymAccess}$`, 'i') }).first().click();

    // Ensure session count is disabled/unchecked if there is a toggle/checkbox
    // Normally "includeSessions: false" is validity-only. Let's see if there is an "Include sessions" switch or checkbox.
    const sessionCountToggle = page.locator('input[type="checkbox"]:has-text("sessions"), button[role="switch"]');
    // If it's a switch/checkbox, we ensure it's off. Let's check visually or check if it's there. 
    // In our config, validity-only does not set sessions. Let's look for "Include sessions" or similar text.
    const includeSessionsLabel = page.locator('label:has-text("Include sessions"), label:has-text("Sessions count")');
    if (await includeSessionsLabel.count() > 0) {
      const isChecked = await page.locator('button[role="switch"][aria-checked="true"], input[type="checkbox"]:checked').count() > 0;
      if (isChecked) {
        await includeSessionsLabel.first().click().catch(() => { });
      }
    }

    console.log('Saving the Service Plan...');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForTimeout(4000);

    // Verify it is in the list
    console.log(`Verifying service plan in list: ${config.servicePlan1.name}`);
    const planInList = page.getByText(config.servicePlan1.name);
    await expect(planInList).toBeVisible({ timeout: 15000 });
    console.log('Validity-Only Service Plan created and verified successfully!');
  });

  test('TC-POS-SERVICE-02: Create Session-Count-Based Service Plan', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to Service Plans page...');
    await page.goto(config.urls.servicePlans);
    await page.waitForTimeout(4000);

    console.log('Clicking Add Service...');
    const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(3000);

    console.log('Filling out Session-Count-Based Service Plan form details...');
    const serviceNameInput = page.getByRole('textbox', { name: 'Service name' });
    await expect(serviceNameInput).toBeVisible({ timeout: 10000 });
    await serviceNameInput.fill(config.servicePlan2.name);

    await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(config.servicePlan2.durationDays);
    await page.getByRole('spinbutton', { name: 'Price' }).fill(config.servicePlan2.price);

    // Membership required -> Required
    await page.getByRole('combobox', { name: 'Membership required to purchase' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.servicePlan2.membershipRequired}$`, 'i') }).first().click();

    // Gym access while active -> None
    await page.getByRole('combobox', { name: 'Gym access while active' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.servicePlan2.gymAccess}$`, 'i') }).first().click();

    // Toggle Include Sessions ON
    // We search for a switch/toggle/checkbox next to "Include sessions"
    const includeSessionsSwitch = page.locator('button[role="switch"], input[type="checkbox"]');
    if (await includeSessionsSwitch.count() > 0) {
      const isChecked = await includeSessionsSwitch.first().getAttribute('aria-checked');
      if (isChecked !== 'true') {
        await includeSessionsSwitch.first().click().catch(() => { });
        await page.waitForTimeout(1000);
      }
    }

    // Fill number of sessions
    const sessionsInput = page.getByRole('spinbutton', { name: 'Number of sessions' }).or(page.locator('input[name="numberOfClasses"], input[placeholder*="Sessions"], input[type="number"]')).last();
    await expect(sessionsInput).toBeVisible({ timeout: 5000 });
    await sessionsInput.fill(config.servicePlan2.sessions);

    console.log('Saving the Service Plan...');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForTimeout(4000);

    // Verify it is in the list
    console.log(`Verifying service plan in list: ${config.servicePlan2.name}`);
    const planInList = page.getByText(config.servicePlan2.name);
    await expect(planInList).toBeVisible({ timeout: 15000 });
    console.log('Session-Count-Based Service Plan created and verified successfully!');
  });

});
