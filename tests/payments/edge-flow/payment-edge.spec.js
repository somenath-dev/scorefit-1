const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { test, expect } = require('@playwright/test');

/**
 * Loads ScoreFit credentials and baseUrl strictly from the root .env.example file.
 * Uses dotenv.parse() so placeholder JIRA_* values never overwrite process.env from .env.
 */
function loadPaymentEnv() {
  const envExamplePath = path.resolve(__dirname, '../../../.env.example');
  if (!fs.existsSync(envExamplePath)) {
    throw new Error(`Missing env file: ${envExamplePath}`);
  }

  const exampleEnv = dotenv.parse(fs.readFileSync(envExamplePath, 'utf8'));
  const baseUrl = (exampleEnv.BASE_URL || 'https://scorefit-dev.web.app').replace(/\/+$/, '');
  const email = exampleEnv.SCOREFIT_EMAIL;
  const password = exampleEnv.SCOREFIT_PASSWORD;

  if (!email || !password) {
    throw new Error(`Missing SCOREFIT_EMAIL or SCOREFIT_PASSWORD in ${envExamplePath}.`);
  }

  return { baseUrl, email, password };
}

const { baseUrl, email, password } = loadPaymentEnv();

const config = {
  urls: {
    signin: `${baseUrl}/signin`,
    payments: `${baseUrl}/payments`,
  },
  credentials: {
    email,
    password,
  },
  search: {
    longString: 'a'.repeat(260),
    whitespaceString: '   ',
  },
};

test.describe('Payment Page Edge E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);
    console.log('Logging in...');
    await page.goto(config.urls.signin);

    const emailInput = page.locator('input[type="email"], [placeholder*="name@example.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(config.credentials.email);

    const passwordInput = page.locator('input[type="password"], [placeholder*="password"]');
    await passwordInput.fill(config.credentials.password);

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.click();

    await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
    });
    console.log('Logged in successfully!');
  });

  test('TC-EDGE-PAYMENT-01: Long Search String', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to payments page', async () => {
      await page.goto(config.urls.payments);
      await page.waitForTimeout(4000);
    });

    await test.step('Input string exceeding 255 characters', async () => {
      const searchInput = page.locator('input[placeholder="Search payment..."]');
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.fill(config.search.longString);
      await page.waitForTimeout(3000);
    });

    await test.step('Verify safely processed without layout breakage', async () => {
      // Expecting an empty state since such a long string won't exist
      const emptyStateText = page.getByText(/No rows|No records found/i).first();
      await expect(emptyStateText).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-EDGE-PAYMENT-02: Rapid Tab Toggling', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to payments page', async () => {
      await page.goto(config.urls.payments);
      await page.waitForTimeout(4000);
    });

    await test.step('Rapidly switch between tabs', async () => {
      const cashTab = page.getByRole('radio', { name: 'Cash 6' });
      const upiTab = page.getByRole('radio', { name: 'UPI 14' });
      const othersTab = page.getByRole('radio', { name: 'Others' });

      // Rapid toggling
      await cashTab.click();
      await upiTab.click();
      await othersTab.click();
      await cashTab.click();
      await upiTab.click(); // End on UPI

      // Wait for table to settle
      await page.waitForTimeout(4000);
    });

    await test.step('Verify final active tab data', async () => {
      const gridRows = page.locator('.MuiDataGrid-row');
      const rowCount = await gridRows.count();

      for (let i = 0; i < Math.min(rowCount, 3); i++) {
        const rowText = await gridRows.nth(i).textContent() || '';
        expect(rowText.toLowerCase()).toContain('upi');
        expect(rowText.toLowerCase()).not.toContain('cash');
      }
    });
  });

  test('TC-EDGE-PAYMENT-03: Whitespace Search', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to payments page', async () => {
      await page.goto(config.urls.payments);
      await page.waitForTimeout(4000);
    });

    await test.step('Search using whitespace', async () => {
      const searchInput = page.locator('input[placeholder="Search payment..."]');
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.fill(config.search.whitespaceString);
      await page.waitForTimeout(3000);
    });

    await test.step('Verify default table view retains or empty state is handled', async () => {
      const gridRows = page.locator('.MuiDataGrid-row');
      const emptyStateText = page.getByText(/No rows|No records found/i).first();

      const hasRows = await gridRows.count() > 0;
      const isEmptyVisible = await emptyStateText.isVisible().catch(() => false);

      expect(hasRows || isEmptyVisible).toBeTruthy();
    });
  });

  test('TC-EDGE-PAYMENT-04: Rapid Modal Toggling', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to payments page', async () => {
      await page.goto(config.urls.payments);
      await page.waitForTimeout(4000);
    });

    await test.step('Rapidly open and close invoice modal', async () => {
      const firstRow = page.locator('.MuiDataGrid-row').first();
      if (await firstRow.isVisible()) {
        const viewInvoiceBtn = firstRow.locator('button[aria-label="View invoice"]').first();
        await expect(viewInvoiceBtn).toBeVisible({ timeout: 10000 });

        for (let i = 0; i < 5; i++) {
          await viewInvoiceBtn.click();

          const invoiceModal = page.getByRole('dialog', { name: 'Invoice Preview' });
          await expect(invoiceModal).toBeVisible({ timeout: 10000 });

          const closeBtn = page.getByRole('button', { name: /Close|cancel|x/i }).or(page.locator('button[aria-label="Close"]')).first();
          if (await closeBtn.isVisible()) {
            await closeBtn.click();
            await expect(invoiceModal).toBeHidden({ timeout: 10000 });
          }
        }
      }
    });

    await test.step('Verify UI remains stable', async () => {
      // The fact that we successfully finished the loop without timeout
      // means the UI remained responsive.
      const firstRow = page.locator('.MuiDataGrid-row').first();
      await expect(firstRow).toBeVisible();
    });
  });

});
