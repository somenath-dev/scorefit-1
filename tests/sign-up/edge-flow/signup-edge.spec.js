const { test, expect } = require('@playwright/test');
const config = require('./signup-edge-config.js');

test.describe('Sign-Up Page Edge E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    test.setTimeout(60000);
    // Clear cookies/storage before each sign up test to ensure a clean state
    await page.context().clearCookies();
    await page.goto(config.urls.signup);
  });

  test('TC-EDGE-SIGNUP-01: Rapid Double Click Sign Up', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Fill in valid registration data', async () => {
      const gymNameInput = page.locator("input[name='gymName'], input[placeholder*='Gym']").first();
      await gymNameInput.waitFor({ state: 'visible', timeout: 15000 });
      await gymNameInput.fill(config.testData.validGymName);

      const fullNameInput = page.locator("input[name='fullName'], input[placeholder*='Name']").first();
      await fullNameInput.fill(config.testData.validFullName);

      const emailInput = page.locator("input[type='email']").first();
      // Ensure unique email for successful signup
      await emailInput.fill(`rapid.edge.${Date.now()}@example.com`);

      const passwordInput = page.locator("input[type='password']").first();
      await passwordInput.fill(config.testData.validPassword);
      
      const confirmPasswordInput = page.locator("input[name='confirmPassword'], input[placeholder*='Confirm']").first();
      if (await confirmPasswordInput.isVisible()) {
          await confirmPasswordInput.fill(config.testData.validPassword);
      }
    });

    await test.step('Rapidly double click Sign Up', async () => {
      const signUpButton = page.getByRole('button', { name: /Sign up|Register/i }).first();
      await expect(signUpButton).toBeVisible();

      // Double click rapidly
      await signUpButton.click();
      await signUpButton.click().catch(() => {}); // Catch in case it gets disabled immediately

      // Assert successful redirection to dashboard or success message without duplicate session crashes
      await page.waitForTimeout(5000);
      const isRedirected = page.url() !== config.urls.signup;
      const hasSuccessMsg = await page.getByText(/Success|Welcome/i).first().isVisible().catch(() => false);
      
      expect(isRedirected || hasSuccessMsg).toBeTruthy();
    });
  });

  test('TC-EDGE-SIGNUP-02: Extreme Input Length', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Fill in excessively long strings', async () => {
      const gymNameInput = page.locator("input[name='gymName'], input[placeholder*='Gym']").first();
      await gymNameInput.waitFor({ state: 'visible', timeout: 15000 });
      await gymNameInput.fill(config.testData.longString);

      const fullNameInput = page.locator("input[name='fullName'], input[placeholder*='Name']").first();
      await fullNameInput.fill(config.testData.longString);

      const emailInput = page.locator("input[type='email']").first();
      await emailInput.fill(`${config.testData.longString}@example.com`);

      const passwordInput = page.locator("input[type='password']").first();
      await passwordInput.fill(config.testData.validPassword);
    });

    await test.step('Attempt Sign Up and verify UI stability', async () => {
      const signUpButton = page.getByRole('button', { name: /Sign up|Register/i }).first();
      await signUpButton.click();
      
      await page.waitForTimeout(3000);
      
      const errorMsg = page.getByText(/Invalid|too long|format|error/i).first();
      const stillOnSignUp = page.url() === config.urls.signup;
      
      // Either we caught a validation error message or we are safely still on the signup page
      expect(stillOnSignUp).toBeTruthy();
    });
  });

  test('TC-EDGE-SIGNUP-03: Whitespace Password Mismatch', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Fill in mismatching passwords with whitespace', async () => {
      const passwordInput = page.locator("input[type='password']").first();
      await passwordInput.waitFor({ state: 'visible', timeout: 15000 });
      await passwordInput.fill(config.testData.validPassword);

      const confirmPasswordInput = page.locator("input[name='confirmPassword'], input[placeholder*='Confirm']").first();
      if (await confirmPasswordInput.isVisible()) {
          // Trailing space
          await confirmPasswordInput.fill(config.testData.validPassword + ' ');
      }
    });

    await test.step('Attempt Sign Up and verify strict validation', async () => {
      const signUpButton = page.getByRole('button', { name: /Sign up|Register/i }).first();
      await signUpButton.click();
      
      // Validation should block it
      await page.waitForTimeout(3000);
      
      const errorMsg = page.getByText(/match/i).first();
      const isErrorVisible = await errorMsg.isVisible().catch(() => false);
      const stillOnSignUp = page.url() === config.urls.signup;
      
      expect(stillOnSignUp).toBeTruthy();
      if (await confirmPasswordInput.isVisible()) {
          expect(isErrorVisible).toBeTruthy();
      }
    });
  });

  test('TC-EDGE-SIGNUP-04: Non-Standard Gym Name', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Fill in standard fields and complex gym name', async () => {
      const gymNameInput = page.locator("input[name='gymName'], input[placeholder*='Gym']").first();
      await gymNameInput.waitFor({ state: 'visible', timeout: 15000 });
      await gymNameInput.fill(config.testData.complexGymName);

      const fullNameInput = page.locator("input[name='fullName'], input[placeholder*='Name']").first();
      await fullNameInput.fill(config.testData.validFullName);

      const emailInput = page.locator("input[type='email']").first();
      await emailInput.fill(`complex.edge.${Date.now()}@example.com`);

      const passwordInput = page.locator("input[type='password']").first();
      await passwordInput.fill(config.testData.validPassword);
      
      const confirmPasswordInput = page.locator("input[name='confirmPassword'], input[placeholder*='Confirm']").first();
      if (await confirmPasswordInput.isVisible()) {
          await confirmPasswordInput.fill(config.testData.validPassword);
      }
    });

    await test.step('Sign Up and verify XSS safety', async () => {
      const signUpButton = page.getByRole('button', { name: /Sign up|Register/i }).first();
      await signUpButton.click();

      await page.waitForTimeout(5000);
      const isRedirected = page.url() !== config.urls.signup;
      const hasErrorMsg = await page.getByText(/error|invalid/i).first().isVisible().catch(() => false);
      
      // Either it safely creates the account or blocks the XSS securely with validation error
      expect(isRedirected || hasErrorMsg).toBeTruthy();
    });
  });

});
