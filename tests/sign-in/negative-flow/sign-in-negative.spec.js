const { test, expect } = require('@playwright/test');
const config = require('./sign-in-config.js');
const SignIn2_config = require('./sign-in-config.js');

test.describe('ScoreFit Live SignIn End-to-End Negative Flow Validation', () => {

  // Set timeout for live site network responses
  test.beforeEach(async ({ }, testInfo) => {
    testInfo.setTimeout(60000);
  });

  test.describe('Zone 1: Sign In Validation Errors', () => {

    test('TC-NEG-SIGNIN-01: Incorrect Password', async ({ page }) => {
      console.log('Running TC-NEG-SIGNIN-01...');
      await page.goto(SignIn2_config.urls.signin);

      const emailInput = page.locator('[placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(SignIn2_config.credentials.validEmail);

      const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
      await passwordInput.fill(SignIn2_config.credentials.incorrectPassword);

      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await signInButton.click();

      // Verify sign in is rejected
      const errorMsg = page.locator('text="Invalid email or password."');
      await expect(errorMsg).toBeVisible({ timeout: 10000 });
    });

    test('TC-NEG-SIGNIN-02: Unregistered Email', async ({ page }) => {
      console.log('Running TC-NEG-SIGNIN-02...');
      await page.goto(SignIn2_config.urls.signin);

      const emailInput = page.locator('[placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(SignIn2_config.credentials.unregisteredEmail);

      const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
      await passwordInput.fill(SignIn2_config.credentials.validPassword);

      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await signInButton.click();

      // Verify sign in is rejected
      const errorMsg = page.locator('text="Invalid email or password."');
      await expect(errorMsg).toBeVisible({ timeout: 10000 });
    });

    test('TC-NEG-SIGNIN-03: Invalid Email Format', async ({ page }) => {
      console.log('Running TC-NEG-SIGNIN-03...');
      await page.goto(SignIn2_config.urls.signin);

      const emailInput = page.locator('[placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(SignIn2_config.credentials.invalidEmailFormat);

      const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
      await passwordInput.fill(SignIn2_config.credentials.validPassword);

      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await signInButton.click();

      // Form validation error check
      const errorMsg = page.locator('text="Enter a valid email address"');
      await expect(errorMsg).toBeVisible().catch(async () => {
        // If native HTML validation is used, browser validation message can be asserted
        const emailValidity = await emailInput.evaluate((el) => el.validity.valid);
        expect(emailValidity).toBe(false);
      });
    });

  });

  test.describe('Authenticated Negative Flow Scenarios', () => {

    // Log in before each test in this describe block
    test.beforeEach(async ({ page }) => {
      console.log('Logging in to execute authenticated negative scenarios...');
      await page.goto(SignIn2_config.urls.signin);

      const emailInput = page.locator('[placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(SignIn2_config.credentials.validEmail);

      const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
      await passwordInput.fill(SignIn2_config.credentials.validPassword);

      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await signInButton.click();

      await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
        await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
      });
      console.log('Logged in successfully.');
    });

    test.describe('Zone 2: Create Department Validation', () => {

      test('TC-NEG-DEPT-01: Empty Department Name', async ({ page }) => {
        console.log('Running TC-NEG-DEPT-01...');
        await page.goto(SignIn2_config.urls.departments);
        await page.waitForTimeout(4000);

        const addDeptBtn = page.getByRole('button', { name: 'Add Department', exact: true });
        await expect(addDeptBtn).toBeVisible({ timeout: 10000 });
        await addDeptBtn.click();
        await page.waitForTimeout(2000);

        // Click Save/Create directly without entering name
        await page.locator('button:has-text("Save"), button:has-text("Create")').first().click();

        const errorMsg = page.locator('text="Department name is required"');
        await expect(errorMsg).toBeVisible({ timeout: 5000 });
      });

    });

    test.describe('Zone 3: Create Staff Validation', () => {

      test('TC-NEG-STAFF-01: Missing Staff Name', async ({ page }) => {
        console.log('Running TC-NEG-STAFF-01...');
        await page.goto(SignIn2_config.urls.staff);
        await page.waitForTimeout(4000);

        const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
        await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
        await addStaffBtn.click();
        await page.waitForTimeout(2000);

        // Fill other fields but leave name blank
        await page.locator('input[name="phone"], input[placeholder*="Phone"]').fill(config.staff.validPhone);

        await page.getByRole('button', { name: 'Save', exact: true }).click();

        const errorMsg = page.locator('text="Name is required"');
        await expect(errorMsg).toBeVisible({ timeout: 5000 });
      });

      test('TC-NEG-STAFF-02: Invalid Phone Length', async ({ page }) => {
        console.log('Running TC-NEG-STAFF-02...');
        await page.goto(SignIn2_config.urls.staff);
        await page.waitForTimeout(4000);

        const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
        await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
        await addStaffBtn.click();
        await page.waitForTimeout(2000);

        await page.locator('input[name="name"], input[placeholder*="Name"], [placeholder*="Staff Name"]').first().fill(config.staff.validName);
        await page.locator('input[name="phone"], input[placeholder*="Phone"]').fill(SignIn2_config.staff.shortPhone); // 9 digits
        await page.getByRole('button', { name: 'Save', exact: true }).click();

        const errorMsg = page.locator('text="Phone must be exactly 10 digits"');
        await expect(errorMsg).toBeVisible({ timeout: 5000 });
      });

      test('TC-NEG-STAFF-03: Invalid Staff Email Format', async ({ page }) => {
        console.log('Running TC-NEG-STAFF-03...');
        await page.goto(SignIn2_config.urls.staff);
        await page.waitForTimeout(4000);

        const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
        await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
        await addStaffBtn.click();
        await page.waitForTimeout(2000);

        await page.locator('input[name="name"], input[placeholder*="Name"], [placeholder*="Staff Name"]').first().fill(config.staff.validName);

        // Email field only renders once "Send Login Invite" is enabled
        await page.getByRole('switch', { name: 'Send Login Invite' }).click();
        await page.locator('input[name="email"], input[placeholder*="Email"]').first().fill(SignIn2_config.staff.invalidEmail);
        await page.getByRole('button', { name: 'Save', exact: true }).click();

        const errorMsg = page.locator('text="Please enter a valid email address"');
        await expect(errorMsg).toBeVisible().catch(async () => {
          const emailInput = page.locator('input[name="email"], input[placeholder*="Email"]').first();
          const emailValidity = await emailInput.evaluate((el) => el.validity.valid);
          expect(emailValidity).toBe(false);
        });
      });

    });

    test.describe('Zone 4: Create Service Plan Validation', () => {

      test('TC-NEG-SPLAN-01: Zero or Negative Price', async ({ page }) => {
        console.log('Running TC-NEG-SPLAN-01...');
        await page.goto(SignIn2_config.urls.servicePlans);
        await page.waitForTimeout(4000);

        const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
        await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
        await addPlanBtn.click();
        await page.waitForTimeout(2000);

        await page.getByRole('textbox', { name: 'Service name' }).fill(SignIn2_config.servicePlan.validName);
        await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(SignIn2_config.servicePlan.validDurationDays);
        await page.getByRole('spinbutton', { name: 'Price' }).fill(SignIn2_config.servicePlan.negativePrice);
        await page.getByRole('button', { name: 'Save', exact: true }).click();

        const errorMsg = page.locator('text="Price must be non-negative"').or(page.locator('text="must be greater than or equal to 0"'));
        await expect(errorMsg).toBeVisible({ timeout: 5000 });
      });

      test('TC-NEG-SPLAN-02: Zero or Negative Validity', async ({ page }) => {
        console.log('Running TC-NEG-SPLAN-02...');
        await page.goto(SignIn2_config.urls.servicePlans);
        await page.waitForTimeout(4000);

        const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
        await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
        await addPlanBtn.click();
        await page.waitForTimeout(2000);

        await page.getByRole('textbox', { name: 'Service name' }).fill(SignIn2_config.servicePlan.validName);
        await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(SignIn2_config.servicePlan.negativeDuration);
        await page.getByRole('spinbutton', { name: 'Price' }).fill(SignIn2_config.servicePlan.validPrice);
        await page.getByRole('button', { name: 'Save', exact: true }).click();

        const errorMsg = page.locator('text="Validity must be at least 1 day"');
        await expect(errorMsg).toBeVisible({ timeout: 5000 });
      });

    });

    test.describe('Zone 5: Create Member Profile Validation', () => {

      test('TC-NEG-MEMBER-01: Phone Boundary (9 / 11 Digits)', async ({ page }) => {
        console.log('Running TC-NEG-MEMBER-01...');
        await page.goto(SignIn2_config.urls.members);
        await page.waitForTimeout(4000);

        const addMemberBtn = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberBtn.click();
        await page.waitForTimeout(2000);

        await page.getByLabel(/name/i).fill(SignIn2_config.member.validName);
        await page.getByLabel(/phone/i).fill(SignIn2_config.member.shortPhone); // 9 digits
        await page.getByRole('button', { name: 'Create Member', exact: true }).click();

        const errorMsg = page.locator('text="Phone must be exactly 10 digits"');
        await expect(errorMsg).toBeVisible({ timeout: 5000 });
      });

      test('TC-NEG-MEMBER-02: Future Date of Birth', async ({ page }) => {
        console.log('Running TC-NEG-MEMBER-02...');
        await page.goto(SignIn2_config.urls.members);
        await page.waitForTimeout(4000);

        const addMemberBtn = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberBtn.click();
        await page.waitForTimeout(2000);

        await page.getByLabel(/name/i).fill(SignIn2_config.member.validName);
        await page.getByLabel(/phone/i).fill(SignIn2_config.member.validPhone);
        await page.getByLabel(/date of birth/i).fill(SignIn2_config.member.futureDob);
        await page.getByRole('button', { name: 'Create Member', exact: true }).click();

        const errorMsg = page.locator('text="Date of birth cannot be in the future"');
        await expect(errorMsg).toBeVisible({ timeout: 5000 });
      });

    });

    test.describe('Zone 6: POS Checkout Validation', () => {

      test('TC-NEG-POS-01: Empty POS Checkout', async ({ page }) => {
        console.log('Running TC-NEG-POS-01...');
        await page.goto(SignIn2_config.urls.members);
        await page.waitForTimeout(4000);

        // POS is opened per-member via the row's "Sell" action, not a global "Open POS" button
        const firstRow = page.locator('.MuiDataGrid-row').first();
        await expect(firstRow).toBeVisible({ timeout: 10000 });
        const sellButton = firstRow.locator('button[aria-label="Sell"]').first();
        await sellButton.click();
        await page.waitForTimeout(3000);

        // Attempt checkout with empty cart (Complete Sale should be disabled)
        const completeSaleBtn = page.getByRole('button', { name: /Complete Sale/i });
        await expect(completeSaleBtn).toBeDisabled();
      });

    });

  });

});
