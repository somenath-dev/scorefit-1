const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

/**
 * Page Object Model for the ScoreFit Accept Invite page (/accept-invite).
 */
class AcceptInvitePage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Form inputs
    this.emailInput = page.locator('input[name="email"], input[type="email"]').first();
    this.passwordInput = page.locator('input[name="password"], input[type="password"]').first();
    this.confirmPasswordInput = page.locator('input[name="confirmPassword"]').first();
    this.submitButton = page.getByRole('button', { name: /Accept Invite|Set Password|Create Account|Submit|Join Workspace/i });

    // Error and Alert Locators
    this.invalidInviteAlert = page.locator('text=/INVALID_INVITE|permission-denied|Invalid or expired invite|Invite not found/i');
    this.rateLimitAlert = page.locator('text=/Too many attempts|cooldown|rate limit/i');
    this.alreadyExistsAlert = page.locator('text=/already exists|belongs to another workspace/i');
  }

  /**
   * Open the /accept-invite page with required query parameters.
   * @param {string} baseUrl
   * @param {string} inviteId
   * @param {string} token
   * @param {string} email
   */
  async goto(baseUrl = 'https://scorefit-dev.web.app', inviteId = '', token = '', email = '') {
    const params = new URLSearchParams();
    if (inviteId) params.append('inviteId', inviteId);
    if (token) params.append('invite', token);
    if (email) params.append('email', email);

    const fullUrl = `${baseUrl}/accept-invite?${params.toString()}`;
    await this.navigateTo(fullUrl);
  }

  /**
   * Complete the invite acceptance form.
   * @param {string} email
   * @param {string} password
   * @param {string} confirmPassword
   */
  async acceptInvite(email, password, confirmPassword = password) {
    if (await this.emailInput.isVisible()) {
      await this.fillField(this.emailInput, email);
    }

    await this.fillField(this.passwordInput, password);

    if (await this.confirmPasswordInput.isVisible()) {
      await this.fillField(this.confirmPasswordInput, confirmPassword);
    }

    await this.clickElement(this.submitButton);
  }

  /**
   * Assert invalid invite error is displayed.
   */
  async expectInvalidInviteError() {
    await expect(this.invalidInviteAlert).toBeVisible({ timeout: 10000 });
  }

  /**
   * Assert rate limit / cooldown error is displayed.
   */
  async expectRateLimitError() {
    await expect(this.invalidInviteAlert.or(this.rateLimitAlert)).toBeVisible({ timeout: 10000 });
  }
}

module.exports = { AcceptInvitePage };
