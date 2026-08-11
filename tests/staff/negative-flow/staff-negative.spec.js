const { test, expect } = require('@playwright/test');
const config = require('./staff-config.js');

test.describe('Staff Management Negative E2E Flow', () => {

  test.beforeEach(async ({ page }, testInfo) => {
    testInfo.setTimeout(60000);

    // Login and navigate to Staff page
    console.log('Logging in and navigating to Staff page...');
    await page.goto(config.urls.signin);

    const emailInput = page.locator('[placeholder*="info@fitzo.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(config.credentials.email);

    const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
    await passwordInput.fill(config.credentials.password);

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.click();

    await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
    });

    await page.goto(config.urls.staff);
    await page.waitForTimeout(4000);
  });

  test('TC-NEG-STAFF-01: Missing Staff Name', async ({ page }) => {
    console.log('Running TC-NEG-STAFF-01...');
    const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
    await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
    await addStaffBtn.click();
    await page.waitForTimeout(2000);

    // Leave name empty, fill phone
    const phoneInput = page.locator('input[name="phone"], input[placeholder*="Phone"]').first();
    await phoneInput.fill(config.staff.validPhone);

    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();

    // Verify Name validation error
    const errorMsg = page.locator('text="Name is required"');
    await expect(errorMsg).toBeVisible({ timeout: 5000 });
  });

  test('TC-NEG-STAFF-02: Invalid Phone Length', async ({ page }) => {
    console.log('Running TC-NEG-STAFF-02...');
    const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
    await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
    await addStaffBtn.click();
    await page.waitForTimeout(2000);

    // Fill valid name, invalid short phone (9 digits)
    const nameInput = page.locator('input[name="name"], input[placeholder*="Name"], [placeholder*="Staff Name"]').first();
    await nameInput.fill(config.staff.validName);

    const phoneInput = page.locator('input[name="phone"], input[placeholder*="Phone"]').first();
    await phoneInput.fill(config.staff.shortPhone);

    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();

    // Verify Phone validation error
    const errorMsg = page.locator('text="Phone must be exactly 10 digits"');
    await expect(errorMsg).toBeVisible({ timeout: 5000 });
  });

  test('TC-NEG-STAFF-03: Invalid Staff Email Format', async ({ page }) => {
    console.log('Running TC-NEG-STAFF-03...');
    const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
    await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
    await addStaffBtn.click();
    await page.waitForTimeout(2000);

    // Fill valid name, invalid email format
    const nameInput = page.locator('input[name="name"], input[placeholder*="Name"], [placeholder*="Staff Name"]').first();
    await nameInput.fill(config.staff.validName);

    // Email field only renders once "Send Login Invite" is enabled
    await page.getByRole('switch', { name: 'Send Login Invite' }).click();
    const emailInputSelector = page.locator('input[name="email"], input[placeholder*="Email"]').first();
    await emailInputSelector.fill(config.staff.invalidEmail);

    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();

    // Verify email format validation message
    const errorMsg = page.locator('text="Please enter a valid email address"');
    await expect(errorMsg).toBeVisible().catch(async () => {
      const emailValidity = await emailInputSelector.evaluate((el) => el.validity.valid);
      expect(emailValidity).toBe(false);
    });
  });

});
