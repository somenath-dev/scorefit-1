const { test, expect } = require('@playwright/test');
const config = require('./payment-config.js');

test.describe('Payment Page Positive E2E Flows', () => {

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

  test('TC-POS-PAYMENT-01: Search Payments by Customer and Order Number', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to payments page...');
    await page.goto(config.urls.payments);
    await page.waitForTimeout(4000);

    const searchInput = page.locator('input[placeholder="Search payment..."]');
    await expect(searchInput).toBeVisible({ timeout: 10000 });

    // 1. Search by Customer Name
    console.log(`Searching for customer: ${config.search.customerName}`);
    await searchInput.fill(config.search.customerName);
    await page.waitForTimeout(3000);

    // Verify customer name is present in the table
    const firstRowCell = page.locator('.MuiDataGrid-row').first();
    await expect(firstRowCell).toContainText(config.search.customerName, { timeout: 10000 });

    // 2. Search by Phone Number
    console.log(`Searching for phone number: ${config.search.customerPhone}`);
    await searchInput.clear();
    await searchInput.fill(config.search.customerPhone);
    await page.waitForTimeout(3000);
    await expect(firstRowCell).toContainText(config.search.customerPhone, { timeout: 10000 });

    // 3. Search by Order Number
    console.log(`Searching for order number: ${config.search.orderNumber}`);
    await searchInput.clear();
    await searchInput.fill(config.search.orderNumber);
    await page.waitForTimeout(3000);
    await expect(firstRowCell).toContainText(config.search.orderNumber, { timeout: 10000 });

    console.log('Search functionality verified successfully!');
  });

  test('TC-POS-PAYMENT-02: Filter Payments by Payment Method Tabs', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to payments page...');
    await page.goto(config.urls.payments);
    await page.waitForTimeout(4000);

    // Filter by Cash Tab
    console.log('Filtering by Cash payment method...');
    const cashTab = page.getByRole('tab', { name: /Cash/i });
    await expect(cashTab).toBeVisible({ timeout: 10000 });
    await cashTab.click();
    await page.waitForTimeout(3000);

    const gridRows = page.locator('.MuiDataGrid-row');
    const rowCount = await gridRows.count();
    console.log(`Found ${rowCount} rows for Cash filter.`);
    for (let i = 0; i < Math.min(rowCount, 3); i++) {
      const rowText = await gridRows.nth(i).textContent() || '';
      expect(rowText.toLowerCase()).toContain('cash');
      expect(rowText.toLowerCase()).not.toContain('upi');
    }

    // Filter by UPI Tab
    console.log('Filtering by UPI payment method...');
    const upiTab = page.getByRole('tab', { name: /UPI/i });
    await upiTab.click();
    await page.waitForTimeout(3000);

    const upiRowCount = await gridRows.count();
    console.log(`Found ${upiRowCount} rows for UPI filter.`);
    for (let i = 0; i < Math.min(upiRowCount, 3); i++) {
      const rowText = await gridRows.nth(i).textContent() || '';
      expect(rowText.toLowerCase()).toContain('upi');
      expect(rowText.toLowerCase()).not.toContain('cash');
    }

    // Filter by All Tab
    console.log('Resetting filter to All...');
    const allTab = page.getByRole('tab', { name: /All/i });
    await allTab.click();
    await page.waitForTimeout(3000);

    console.log('Filter functionality verified successfully!');
  });

  test('TC-POS-PAYMENT-03: View Payment Invoice Details', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to payments page...');
    await page.goto(config.urls.payments);
    await page.waitForTimeout(4000);

    // Locate the first payment row view invoice button
    const firstRow = page.locator('.MuiDataGrid-row').first();
    await expect(firstRow).toBeVisible({ timeout: 10000 });

    const viewInvoiceBtn = firstRow.locator('button[aria-label="View invoice"]').first();
    await expect(viewInvoiceBtn).toBeVisible({ timeout: 10000 });

    console.log('Clicking on View invoice...');
    await viewInvoiceBtn.click();
    await page.waitForTimeout(4000);

    const invoiceModal = page.getByRole('dialog', { name: 'Invoice Preview' });
    await expect(invoiceModal).toBeVisible({ timeout: 15000 });

    const closeBtn = page.getByRole('button', { name: /Close|cancel|x/i }).or(page.locator('button[aria-label="Close"]')).first();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
      await page.waitForTimeout(2000);
    }

    console.log('View Invoice details verified successfully!');
  });

});
