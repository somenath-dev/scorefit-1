const { test, expect } = require('@playwright/test');
const config = require('./order-negative-config.js');

test.describe('Order Page Negative E2E Flows', () => {
  // Run tests in serial mode to avoid POS checkout collision on the same member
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

  test('TC-NEG-ORDER-01: Discount Exceeds Subtotal', async ({ page }) => {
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

    await test.step('Add plan to cart and apply exceeding discount', async () => {
      const planCard = page.getByText(config.testData.targetPlanName, { exact: true }).first();
      await planCard.click();
      await page.waitForTimeout(1000);

      const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
      await addToCartButton.click();
      await page.waitForTimeout(2000);

      // Apply discount
      const discountInput = page.getByRole('spinbutton', { name: /Discount/i }).first();
      if (await discountInput.isVisible()) {
        await discountInput.clear();
        await discountInput.fill(config.testData.discountExceeding);
        await page.keyboard.press('Tab');
        await page.waitForTimeout(1000);
      }
    });

    await test.step('Verify error or disabled checkout', async () => {
      const errorMsg = page.getByText(/Discount cannot exceed subtotal/i).first();
      const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
      
      // Either error message is visible or button is disabled
      const isErrorVisible = await errorMsg.isVisible();
      const isDisabled = await completeSaleBtn.isDisabled();
      
      expect(isErrorVisible || isDisabled).toBeTruthy();
    });
  });

  test('TC-NEG-ORDER-02: Overpayment Validation', async ({ page }) => {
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

    await test.step('Add plan and attempt overpayment', async () => {
      const planCard = page.getByText(config.testData.targetPlanName, { exact: true }).first();
      await planCard.click();
      await page.waitForTimeout(1000);

      const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
      await addToCartButton.click();
      await page.waitForTimeout(2000);

      const partialBtn = page.getByRole('button', { name: 'Partial', exact: true });
      await partialBtn.click();
      await page.waitForTimeout(2000);

      const paidAmountInput = page.getByRole('spinbutton', { name: 'Amount (₹)', exact: true });
      await paidAmountInput.clear();
      await paidAmountInput.fill(config.testData.overpaymentAmount);
      await page.keyboard.press('Tab');
      await page.waitForTimeout(1000);
    });

    await test.step('Verify overpayment cap or error', async () => {
      const paidAmountInput = page.getByRole('spinbutton', { name: 'Amount (₹)', exact: true });
      const value = await paidAmountInput.inputValue();
      const isCapped = parseInt(value, 10) <= config.testData.planPrice;
      
      const errorMsg = page.getByText(/Payment amount cannot exceed total payable/i).first();
      const isErrorVisible = await errorMsg.isVisible();
      
      expect(isCapped || isErrorVisible).toBeTruthy();
    });
  });

  test('TC-NEG-ORDER-03: Price Override without Required Reason', async ({ page }) => {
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

    await test.step('Add plan and override price', async () => {
      const planCard = page.getByText(config.testData.targetPlanName, { exact: true }).first();
      await planCard.click();
      await page.waitForTimeout(1000);

      const priceInput = page.getByRole('spinbutton', { name: /Price/i }).first();
      if (await priceInput.isVisible()) {
        await priceInput.clear();
        await priceInput.fill(config.testData.priceOverrideAmount);
      }

      const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
      await addToCartButton.click();
      await page.waitForTimeout(2000);
    });

    await test.step('Verify complete sale is blocked', async () => {
      const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
      const errorMsg = page.getByText(/Override reason is required/i).first();
      
      const isDisabled = await completeSaleBtn.isDisabled();
      const isErrorVisible = await errorMsg.isVisible();
      
      expect(isDisabled || isErrorVisible).toBeTruthy();
    });
  });

  test('TC-NEG-ORDER-06: Direct Cancellation of Paid/Partially Paid Order', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to orders', async () => {
      await page.goto(config.urls.orders);
      await page.waitForTimeout(5000);
    });

    await test.step('Locate a paid/partially paid order', async () => {
      // For this test, we try to find a partially paid order
      const paidOrderRow = page.locator('.MuiDataGrid-row:has-text("partially_paid")').first();
      if (await paidOrderRow.count() > 0) {
         await expect(paidOrderRow).toBeVisible();
         
         const cancelBtn = paidOrderRow.locator('button[aria-label="Cancel Order"]').first();
         
         // Button should be hidden or disabled
         const isHidden = await cancelBtn.isHidden();
         const isDisabled = await cancelBtn.isDisabled().catch(() => true);
         
         expect(isHidden || isDisabled).toBeTruthy();
      }
    });
  });

});
