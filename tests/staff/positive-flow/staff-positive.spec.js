const { test, expect } = require('@playwright/test');
const config = require('./staff-config.js');

test.describe('Staff Management Positive E2E Flow', () => {

  test('Verify successful staff creation and listing', async ({ page }) => {
    // Set a generous timeout for live network interactions
    test.setTimeout(90000);

    // 1. Log In
    console.log('Step 1: Logging in...');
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

    // 2. Navigate to Staff Window
    console.log('Step 2: Navigating to Staff page...');
    await page.goto(config.urls.staff);
    await page.waitForTimeout(4000); // Allow staff directory to load

    // 3. Add Staff Member
    console.log('Step 3: Clicking Add Staff and filling details...');
    const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
    await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
    await addStaffBtn.click();
    await page.waitForTimeout(2000);

    // Fill details
    const nameInput = page.locator('input[name="name"], input[placeholder*="Name"], [placeholder*="Staff Name"]').first();
    await expect(nameInput).toBeVisible({ timeout: 5000 });
    await nameInput.fill(config.staff.name);

    const phoneInput = page.locator('input[name="phone"], input[placeholder*="Phone"]').first();
    await phoneInput.fill(config.staff.phone);

    const emailInputSelector = page.locator('input[name="email"], input[placeholder*="Email"]').first();
    if (await emailInputSelector.isVisible()) {
      await emailInputSelector.fill(config.staff.email);
    }

    // Select Role
    await page.getByRole('combobox', { name: 'Role' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.staff.role}$`, 'i') }).first().click();

    // 4. Save and Verify Listing
    console.log('Step 4: Saving staff member...');
    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();
    await page.waitForTimeout(4000);

    // Check if the staff member is visible in the directory list
    const staffInList = page.getByText(config.staff.name);
    await expect(staffInList).toBeVisible({ timeout: 15000 });
    console.log(`Staff successfully created and verified in listing: ${config.staff.name}`);
  });

});
