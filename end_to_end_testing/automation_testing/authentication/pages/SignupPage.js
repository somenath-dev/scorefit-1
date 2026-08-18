const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

/**
 * Page Object Model for the ScoreFit Sign Up page (/signup).
 */
class SignupPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Form inputs
    this.emailInput = page.locator('input[name="email"], input[type="email"]').first();
    this.passwordInput = page.locator('input[name="password"]').first();
    this.confirmPasswordInput = page.locator('input[name="confirmPassword"]').first();
    this.termsCheckbox = page.locator('input[type="checkbox"]').first();
    this.signUpButton = page.locator('button[type="submit"], button:has-text("Sign Up"), button:has-text("Create Account")').first();

    // Google Sign Up
    this.googleSignUpButton = page.locator('button:has-text("Google"), button:has-text("Continue with Google")').first();

    // Validation & Error Alerts
    this.emailConflictError = page.locator('text="An account with this email already exists."');
    this.shortPasswordError = page.locator('text="Password must be at least 6 characters."');
    this.passwordMismatchError = page.locator('text=/Passwords do not match|Passwords must match/i');
    this.termsRequiredError = page.locator('text=/Please accept terms|Terms and Conditions must be accepted/i');
  }

  /**
   * Open the /signup page.
   * @param {string} baseUrl
   */
  async goto(baseUrl = 'https://scorefit-dev.web.app') {
    await this.navigateTo(`${baseUrl}/signup`);
  }

  /**
   * Fill registration form and submit.
   * @param {string} email
   * @param {string} password
   * @param {string} confirmPassword
   * @param {boolean} acceptTerms
   */
  async signUp(email, password, confirmPassword = password, acceptTerms = true) {
    await this.fillField(this.emailInput, email);
    await this.fillField(this.passwordInput, password);
    await this.fillField(this.confirmPasswordInput, confirmPassword);

    if (acceptTerms) {
      await this.termsCheckbox.check().catch(async () => {
        await this.termsCheckbox.click();
      });
    }

    await this.clickElement(this.signUpButton);
  }

  /**
   * Assert user is redirected to /pricing upon successful account creation.
   */
  async expectRedirectToPricing(timeout = 20000) {
    await this.page.waitForURL('**/pricing', { timeout });
    expect(this.page.url()).toContain('/pricing');
  }

  /**
   * Assert email conflict error is displayed.
   */
  async expectEmailConflictError() {
    await expect(this.emailConflictError).toBeVisible({ timeout: 10000 });
  }

  /**
   * Assert password mismatch or validation error.
   */
  async expectPasswordError() {
    await expect(this.shortPasswordError.or(this.passwordMismatchError)).toBeVisible({ timeout: 10000 });
  }
}

module.exports = { SignupPage };
