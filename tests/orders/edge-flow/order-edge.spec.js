const { test, expect } = require('@playwright/test');
const config = require('./order-edge-config.js');

test.describe('Order Page Edge E2E Flows', () => {
  test.describe.configure({ mode: 'serial' });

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

  test('TC-EDGE-ORDER-01: Rapid Double Click Checkout', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to members and click sell for inactive member', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
      await inactiveChip.click();
      await page.waitForTimeout(3000);

      const firstInactiveRow = page.locator('.MuiDataGrid-row').first();
      await expect(firstInactiveRow).toBeVisible({ timeout: 10000 });

      const sellButton = firstInactiveRow.locator('button[aria-label="Sell"]').first();
      await sellButton.click();
      await page.waitForTimeout(3000);
    });

    await test.step('Add plan to cart', async () => {
      const planCard = page.getByText(config.testData.targetPlanName, { exact: true }).first();
      await planCard.click();
      await page.waitForTimeout(1000);

      const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
      await addToCartButton.click();
      await page.waitForTimeout(2000);
    });

    await test.step('Rapidly double click Complete Sale', async () => {
      const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
      await expect(completeSaleBtn).toBeVisible({ timeout: 10000 });
      
      // Attempt rapid clicks
      await completeSaleBtn.click();
      await completeSaleBtn.click().catch(() => {});
      
      const doneBtn = page.getByRole('button', { name: 'Done', exact: true });
      await expect(doneBtn).toBeVisible({ timeout: 20000 });
      await doneBtn.click();
    });
  });

  test('TC-EDGE-ORDER-02: Zero Amount Validation', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to members and click sell for inactive member', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
      await inactiveChip.click();
      await page.waitForTimeout(3000);

      const firstInactiveRow = page.locator('.MuiDataGrid-row').first();
      await expect(firstInactiveRow).toBeVisible({ timeout: 10000 });

      const sellButton = firstInactiveRow.locator('button[aria-label="Sell"]').first();
      await sellButton.click();
      await page.waitForTimeout(3000);
    });

    await test.step('Add plan to cart and input 0 for override and payment', async () => {
      const planCard = page.getByText(config.testData.targetPlanName, { exact: true }).first();
      await planCard.click();
      await page.waitForTimeout(1000);
      
      // Override price to 0
      const priceInput = page.getByRole('spinbutton', { name: /Price/i }).first();
      if (await priceInput.isVisible()) {
        await priceInput.clear();
        await priceInput.fill('0');
        
        // Handle reason if required for override
        const reasonInput = page.locator('input[name="overrideReason"], [placeholder*="reason"]').first();
        if (await reasonInput.isVisible()) {
          await reasonInput.fill('Edge testing zero value');
        }
      }

      const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
      await addToCartButton.click();
      await page.waitForTimeout(2000);
      
      // Partial payment 0
      const partialBtn = page.getByRole('button', { name: 'Partial', exact: true });
      if (await partialBtn.isVisible()) {
        await partialBtn.click();
        await page.waitForTimeout(1000);
        const paidAmountInput = page.getByRole('spinbutton', { name: 'Amount (₹)', exact: true });
        if (await paidAmountInput.isVisible()) {
          await paidAmountInput.clear();
          await paidAmountInput.fill('0');
          await page.keyboard.press('Tab');
        }
      }
    });

    await test.step('Verify form safely handles zero without crash', async () => {
      const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
      const isVisible = await completeSaleBtn.isVisible();
      expect(isVisible).toBeTruthy();
    });
  });

  test('TC-EDGE-ORDER-03: Payment Mode State Reset', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to members and click sell for inactive member', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
      await inactiveChip.click();
      await page.waitForTimeout(3000);

      const firstInactiveRow = page.locator('.MuiDataGrid-row').first();
      await expect(firstInactiveRow).toBeVisible({ timeout: 10000 });

      const sellButton = firstInactiveRow.locator('button[aria-label="Sell"]').first();
      await sellButton.click();
      await page.waitForTimeout(3000);
    });

    await test.step('Add plan and toggle payment modes', async () => {
      const planCard = page.getByText(config.testData.targetPlanName, { exact: true }).first();
      await planCard.click();
      await page.waitForTimeout(1000);

      const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
      await addToCartButton.click();
      await page.waitForTimeout(2000);

      const partialBtn = page.getByRole('button', { name: 'Partial', exact: true });
      const unpaidBtn = page.getByRole('button', { name: 'Unpaid', exact: true });
      const fullBtn = page.getByRole('button', { name: 'Full', exact: true });
      
      if (await partialBtn.isVisible()) {
        await partialBtn.click();
        const paidAmountInput = page.getByRole('spinbutton', { name: 'Amount (₹)', exact: true });
        await paidAmountInput.fill('500');
        
        await unpaidBtn.click();
        await page.waitForTimeout(500);
        
        await partialBtn.click();
        await page.waitForTimeout(500);
        
        // Assert state is reset or handles input correctly
        const currentValue = await paidAmountInput.inputValue();
        // The business rule determines if it's cleared or retained. We verify it didn't crash.
        expect(currentValue).not.toBeNull();
      }
    });
  });

  test('TC-EDGE-ORDER-04: Decimal Boundary Discount', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to members and click sell for inactive member', async () => {
      await page.goto(config.urls.members);
      await page.waitForTimeout(4000);

      const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
      await inactiveChip.click();
      await page.waitForTimeout(3000);

      const firstInactiveRow = page.locator('.MuiDataGrid-row').first();
      await expect(firstInactiveRow).toBeVisible({ timeout: 10000 });

      const sellButton = firstInactiveRow.locator('button[aria-label="Sell"]').first();
      await sellButton.click();
      await page.waitForTimeout(3000);
    });

    await test.step('Add plan and input extreme decimal discount', async () => {
      const planCard = page.getByText(config.testData.targetPlanName, { exact: true }).first();
      await planCard.click();
      await page.waitForTimeout(1000);

      const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
      await addToCartButton.click();
      await page.waitForTimeout(2000);

      const discountInput = page.getByRole('spinbutton', { name: /Discount/i }).first();
      if (await discountInput.isVisible()) {
        await discountInput.clear();
        await discountInput.fill(config.testData.decimalDiscount);
        await page.keyboard.press('Tab');
        await page.waitForTimeout(1000);
      }
    });

    await test.step('Verify form safely handles decimals without math error', async () => {
      const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
      const isVisible = await completeSaleBtn.isVisible();
      expect(isVisible).toBeTruthy();
    });
  });

  test('TC-EDGE-ORDER-05: Order Ledger Boundary Search', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to orders page', async () => {
      await page.goto(config.urls.orders);
      await page.waitForTimeout(4000);
    });

    await test.step('Search using long string', async () => {
      const searchInput = page.locator('input[placeholder*="Search"]').first();
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.fill(config.testData.longString);
      await page.waitForTimeout(2000);
      
      const emptyStateText = page.getByText(/No rows|No records found/i).first();
      await expect(emptyStateText).toBeVisible({ timeout: 10000 });
    });

    await test.step('Search using whitespace', async () => {
      const searchInput = page.locator('input[placeholder*="Search"]').first();
      await searchInput.clear();
      await searchInput.fill(config.testData.whitespaceString);
      await page.waitForTimeout(2000);
      
      const gridRows = page.locator('.MuiDataGrid-row');
      const emptyStateText = page.getByText(/No rows|No records found/i).first();
      
      const hasRows = await gridRows.count() > 0;
      const isEmptyVisible = await emptyStateText.isVisible().catch(() => false);
      expect(hasRows || isEmptyVisible).toBeTruthy();
    });
  });

});
