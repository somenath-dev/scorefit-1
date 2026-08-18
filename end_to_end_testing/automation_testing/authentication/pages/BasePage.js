const { expect } = require('@playwright/test');

/**
 * BasePage provides shared helper methods, navigation handlers,
 * and resilient element interactors across all Authentication Page Objects.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.progressBar = page.getByRole('progressbar');
    this.spinner = page.locator('.loading-spinner, .spinner, [aria-busy="true"]');
  }

  /**
   * Navigate to a relative or absolute URL and wait for page stabilization.
   * @param {string} url
   */
  async navigateTo(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await this.waitForLoaders();
  }

  /**
   * Wait for transient progress bars and loading spinners to disappear.
   */
  async waitForLoaders(timeout = 10000) {
    try {
      if (await this.progressBar.isVisible()) {
        await this.progressBar.waitFor({ state: 'hidden', timeout });
      }
    } catch {
      // Loader hidden or didn't appear
    }
  }

  /**
   * Resilient fill helper with visibility wait.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} value
   */
  async fillField(locator, value) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.fill(value);
  }

  /**
   * Resilient click helper with auto-scroll into view.
   * @param {import('@playwright/test').Locator} locator
   */
  async clickElement(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.scrollIntoViewIfNeeded();
    await locator.click();
  }

  /**
   * Capture a debug screenshot into the test-results folder.
   * @param {string} name
   */
  async takeScreenshot(name) {
    await this.page.screenshot({
      path: `test-results/screenshots/${name}-${Date.now()}.png`,
      fullPage: true,
    });
  }
}

module.exports = { BasePage };
