const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

/**
 * Page Object Model for the ScoreFit Sign In page (/signin).
 */
class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Form inputs
    this.emailInput = page.locator('[placeholder*="info@fitzo.com"], input[name="email"], input[type="email"]').first();
    this.passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"], input[name="password"], input[type="password"]').first();
    this.keepSignedInCheckbox = page.locator('input[type="checkbox"], label:has-text("Keep me signed in")').first();
    this.signInButton = page.getByRole('button', { name: /Sign in/i, exact: true });

    // Forgot password elements
    this.forgotPasswordLink = page.locator('button:has-text("Forgot password"), a:has-text("Forgot password"), text="Forgot password"').first();
    this.forgotPasswordEmailInput = page.locator('input[placeholder*="email"], input[type="email"]').last();
    this.resetPasswordSubmitButton = page.getByRole('button', { name: /Reset Password|Send Reset Link|Submit|Send Email/i });
    this.backToSignInButton = page.getByRole('button', { name: /Back to Sign in|Back to login/i });

    // Third-party Auth
    this.googleSignInButton = page.locator('button:has-text("Google"), button:has-text("Continue with Google")').first();

    // Feedback messages
    this.invalidCredentialsError = page.locator('text="Invalid email or password."');
    this.disabledAccountError = page.locator('text="User account disabled"');
    this.tenantDisabledError = page.locator('text="Tenant account disabled"');
    this.emailFormatError = page.locator('text="Enter a valid email address"');
    this.resetSuccessMessage = page.locator('text=/Reset email sent|Check your inbox|Success|Password reset email dispatched/i');

    // Authenticated Shell / Navigation
    this.userMenuButton = page.locator('[data-testid="user-menu"], button:has([aria-label*="Profile"]), button:has(svg), button.avatar-btn, [aria-haspopup="menu"]').last();
    this.signOutButton = page.getByRole('button', { name: /Sign Out|Logout/i });
    this.profileLink = page.getByRole('link', { name: /Profile|Settings/i });
  }

  /**
   * Open the /signin page.
   * @param {string} baseUrl
   */
  async goto(baseUrl = 'https://scorefit-dev.web.app') {
    await this.navigateTo(`${baseUrl}/signin`);
  }

  /**
   * Fill credentials and submit sign-in form.
   * @param {string} email
   * @param {string} password
   * @param {boolean} keepSignedIn
   */
  async signIn(email, password, keepSignedIn = false) {
    await this.fillField(this.emailInput, email);
    await this.fillField(this.passwordInput, password);

    if (keepSignedIn && (await this.keepSignedInCheckbox.isVisible())) {
      await this.keepSignedInCheckbox.check().catch(() => {});
    }

    await this.clickElement(this.signInButton);
  }

  /**
   * Submit forgot password request.
   * @param {string} email
   */
  async requestPasswordReset(email) {
    await this.clickElement(this.forgotPasswordLink);
    await this.fillField(this.forgotPasswordEmailInput, email);
    await this.clickElement(this.resetPasswordSubmitButton);
  }

  /**
   * Perform Sign-Out from the active CRM shell.
   */
  async signOut() {
    // Attempt clicking avatar/user menu first
    if (await this.userMenuButton.isVisible()) {
      await this.userMenuButton.click();
      await this.page.waitForTimeout(500);
    }

    // Click Sign Out
    if (await this.signOutButton.isVisible()) {
      await this.signOutButton.click();
    } else {
      // Fallback: direct button or text
      const fallbackLogout = this.page.locator('button:has-text("Sign Out"), button:has-text("Log out"), a:has-text("Sign Out")').first();
      await fallbackLogout.click();
    }

    // Verify redirected back to sign-in
    await this.page.waitForURL('**/signin', { timeout: 15000 });
  }

  /**
   * Assert user is successfully routed to CRM shell or specified route.
   */
  async expectSuccessfulLogin(expectedUrlPattern = /(\/|\/members|\/dashboard)/) {
    await this.page.waitForURL(expectedUrlPattern, { timeout: 20000 });
    expect(this.page.url()).not.toContain('/signin');
  }

  /**
   * Assert invalid credentials alert is visible.
   */
  async expectInvalidCredentialsError() {
    await expect(this.invalidCredentialsError).toBeVisible({ timeout: 10000 });
  }

  /**
   * Assert account disabled alert is visible.
   */
  async expectDisabledAccountError() {
    await expect(this.disabledAccountError).toBeVisible({ timeout: 10000 });
  }
}

module.exports = { LoginPage };
