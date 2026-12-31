const { test, expect } = require('@playwright/test');
const SignUp2_config = require('./sign-up-config.js');
const SignUp2config = SignUp2_config;
const config = SignUp2_config;
const credentials = require('../../support/credentials.js');

test.describe('ScoreFit Live End-to-End Negative Flow Validation', () => {

  // Set timeout for live site network responses
  test.beforeEach(async ({ }, testInfo) => {
    testInfo.setTimeout(45000);
  });

  test.describe('Zone 1: Signup Validation Errors', () => {

    test('TC-NEG-SIGNUP-01: Duplicate Email Signup', async ({ page }) => {
      console.log('Running TC-NEG-SIGNUP-01...');
      await page.goto(`${SignUp2_config.baseUrl}/signup`);
      await page.locator("//input[@name='email']").fill(SignUp2_config.signup.duplicateEmail);
      await page.locator("//input[@name='password']").fill(SignUp2_config.signup.validPassword);
      await page.locator("//input[@name='confirmPassword']").fill(SignUp2_config.signup.validPassword);
      await page.locator("//input[@type='checkbox']").click();
      await page.locator("//button[@type='submit']").click();

      // Verify registration is rejected with duplicate email warning
      const errorMsg = page.locator('text="An account with this email already exists."');
      await expect(errorMsg).toBeVisible({ timeout: 10000 });
    });

    test('TC-NEG-SIGNUP-02: Invalid Email Format', async ({ page }) => {
      console.log('Running TC-NEG-SIGNUP-02...');
      await page.goto(`${SignUp2_config.baseUrl}/signup`);
      await page.locator("//input[@name='email']").fill(SignUp2_config.signup.invalidEmail);
      await page.locator("//input[@name='password']").fill(SignUp2_config.signup.validPassword);
      await page.locator("//input[@name='confirmPassword']").fill(SignUp2_config.signup.validPassword);
      await page.locator("//input[@type='checkbox']").click();

      // Attempt submit
      await page.locator("//button[@type='submit']").click();

      // Verify email validation message is displayed
      const errorMsg = page.locator('text="Enter a valid email address"');
      await expect(errorMsg).toBeVisible();
    });

    test('TC-NEG-SIGNUP-03: Weak Password Length', async ({ page }) => {
      console.log('Running TC-NEG-SIGNUP-03...');
      await page.goto(`${SignUp2_config.baseUrl}/signup`);
      await page.locator("//input[@name='email']").fill(SignUp2_config.signup.validEmail);
      await page.locator("//input[@name='password']").fill(SignUp2_config.signup.weakPassword);
      await page.locator("//input[@name='confirmPassword']").fill(SignUp2_config.signup.weakPassword);
      await page.locator("//input[@type='checkbox']").click();
      await page.locator("//button[@type='submit']").click();

      const errorMsg = page.locator('text="Password must be at least 6 characters"');
      await expect(errorMsg).toBeVisible();
    });

    test('TC-NEG-SIGNUP-04: Missing Terms and Conditions Agreement', async ({ page }) => {
      console.log('Running TC-NEG-SIGNUP-04...');
      await page.goto(`${SignUp2_config.baseUrl}/signup`);
      await page.locator("//input[@name='email']").fill(SignUp2_config.signup.validEmail);
      await page.locator("//input[@name='password']").fill(SignUp2_config.signup.validPassword);
      await page.locator("//input[@name='confirmPassword']").fill(SignUp2_config.signup.validPassword);

      // Verify submit button is disabled when checkbox is unchecked
      const submitBtn = page.locator("//button[@type='submit']");
      await expect(submitBtn).toBeDisabled();
    });

  });

  test.describe('Authenticated Negative Flow Scenarios', () => {

    // Zones 2-6 exercise protected routes, so log in first
    test.beforeEach(async ({ page }) => {
      console.log('Logging in to execute authenticated negative scenarios...');
      await page.goto(`${SignUp2_config.baseUrl}/signin`);

      const emailInput = page.locator('[placeholder*="name@example.com"]');
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(credentials.email);

      const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
      await passwordInput.fill(credentials.password);

      const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
      await signInButton.click();

      await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
        await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
      });
      console.log('Logged in successfully.');
    });

  test.describe('Zone 2: Pricing & Plan Selection Bypass', () => {

    test('TC-NEG-PRICING-01: Direct URL Bypassing to Create Business', async ({ page }) => {
      console.log('Running TC-NEG-PRICING-01...');
      // Navigating directly to /create-business without plan selection
      await page.goto(`${SignUp2_config.baseUrl}/create-business`);

      // Expected to redirect user back to pricing page
      await page.waitForURL('**/pricing', { timeout: 10000 });
      const pricingHeader = page.locator('text="Choose your plan"');
      await expect(pricingHeader).toBeVisible();
    });

  });

  test.describe('Zone 3: Setup Gym Business Profile Validation', () => {

    test('TC-NEG-BIZ-01: Duplicate Business ID', async ({ page }) => {
      console.log('Running TC-NEG-BIZ-01...');
      // Assumes we are logged in or bypass to /create-business is simulated
      await page.goto(`${SignUp2_config.baseUrl}/create-business`);
      await page.locator("input[name='name']").fill(SignUp2_config.business.validName);
      await page.locator("input[name='id']").fill(SignUp2_config.business.duplicateId);
      await page.locator("input[name='contactPerson']").fill(SignUp2_config.business.contactPerson || 'Contact');
      await page.locator("input[placeholder='Phone number']").fill(SignUp2_config.business.validPhone);
      await page.locator("textarea[name='address']").fill(SignUp2_config.business.address);
      await page.getByRole('button', { name: 'Create Business', exact: true }).click();

      const errorMsg = page.locator('text="Business ID is already taken."');
      await expect(errorMsg).toBeVisible();
    });

    test('TC-NEG-BIZ-02: Missing Required Fields', async ({ page }) => {
      console.log('Running TC-NEG-BIZ-02...');
      await page.goto(`${SignUp2_config.baseUrl}/create-business`);
      await page.locator("input[name='id']").fill(SignUp2_config.business.validId);

      // Leave name, contact, phone empty
      await page.getByRole('button', { name: 'Create Business', exact: true }).click();

      // Check validation error messages
      const requiredFieldsMsgs = page.locator('text="This field is required."');
      await expect(requiredFieldsMsgs.first()).toBeVisible();
    });

  });

  test.describe('Zone 4: Create Membership Plan Validation', () => {

    test('TC-NEG-PLAN-01: Negative or Zero Price Validation', async ({ page }) => {
      console.log('Running TC-NEG-PLAN-01...');
      await page.goto(`${SignUp2_config.baseUrl}/plans`);
      await page.getByRole('button', { name: 'Add Plan', exact: true }).click();

      await page.locator("input[name='name']").fill(SignUp2_config.plan.validName);
      await page.locator("input[name='duration']").fill(SignUp2_config.plan.validDurationDays);
      await page.locator("input[name='price']").fill(SignUp2_config.plan.negativePrice);
      await page.getByRole('button', { name: 'Save', exact: true }).click();

      const errorMsg = page.locator('text="Price must be non-negative"');
      await expect(errorMsg).toBeVisible();
    });

    test('TC-NEG-PLAN-02: Negative or Zero Plan Duration', async ({ page }) => {
      console.log('Running TC-NEG-PLAN-02...');
      await page.goto(`${SignUp2_config.baseUrl}/plans`);
      await page.getByRole('button', { name: 'Add Plan', exact: true }).click();

      await page.locator("input[name='name']").fill(SignUp2_config.plan.validName);
      await page.locator("input[name='duration']").fill(SignUp2_config.plan.negativeDuration);
      await page.locator("input[name='price']").fill(SignUp2_config.plan.validPrice);
      await page.getByRole('button', { name: 'Save', exact: true }).click();

      const errorMsg = page.locator('text="Duration must be at least 1 day"');
      await expect(errorMsg).toBeVisible();
    });

  });

  test.describe('Zone 5: Create Member Profile Validation', () => {

    test('TC-NEG-MEMBER-01 & 02: Member Phone Number Boundary Length', async ({ page }) => {
      console.log('Running TC-NEG-MEMBER-01 & 02...');
      await page.goto(`${SignUp2_config.baseUrl}/members`);
      await page.getByRole('button', { name: 'Add Member', exact: true }).click();

      await page.getByRole('textbox', { name: 'Name', exact: true }).fill(SignUp2_config.member.name);

      // 1. Try 9 digits
      await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(SignUp2_config.member.shortPhone);
      await page.getByRole('button', { name: 'Create Member', exact: true }).click();
      let errorMsg = page.locator('text="Phone must be exactly 10 digits"');
      await expect(errorMsg).toBeVisible();

      // 2. Try 11 digits
      await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(SignUp2_config.member.longPhone);
      await page.getByRole('button', { name: 'Create Member', exact: true }).click();
      await expect(errorMsg).toBeVisible();
    });

  });

  test.describe('Zone 6: POS Checkout Validation', () => {

    test('TC-NEG-POS-01: Empty Cart Checkout Restriction', async ({ page }) => {
      console.log('Running TC-NEG-POS-01...');
      await page.goto(`${SignUp2_config.baseUrl}/members`);
      await page.waitForTimeout(6000);

      // POS is opened per-member via the row's "Sell" action, not a global "Open POS" button
      const firstRow = page.locator('.MuiDataGrid-row').first();
      await expect(firstRow).toBeVisible({ timeout: 20000 });
      const sellButton = firstRow.locator('button[aria-label="Sell"]').first();
      await sellButton.click();
      await page.waitForTimeout(3000);

      // Attempt to Complete Sale with empty cart
      const completeSaleBtn = page.getByRole('button', { name: /Complete Sale/i });
      await expect(completeSaleBtn).toBeDisabled();
    });

  });

  }); // Authenticated Negative Flow Scenarios

});
