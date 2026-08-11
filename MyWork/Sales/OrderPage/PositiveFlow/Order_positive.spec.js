const { test, expect } = require('@playwright/test');
const config = require('./Order_config.js');

test.describe('Order Page Positive E2E Flows', () => {
  // Run tests in serial mode to avoid POS checkout collision on the same member
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);
    console.log('Logging in...');
    await page.goto(config.urls.signin);

    const emailInput = page.locator('input[type="email"], [placeholder*="info@fitzo.com"]');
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

  test('TC-POS-ORDER-01: Choose Plan, Sell with Partial Payment, Verify Order and Invoice Preview', async ({ page }) => {
    test.setTimeout(90000);

    // 1. Choose an active plan from the Plans page
    console.log('Navigating to plans page to choose an active plan...');
    await page.goto('https://scorefit-dev.web.app/plans');
    await page.waitForTimeout(4000);

    const targetPlanName = 'Unisex Gym Plan';
    const planHeader = page.getByText(targetPlanName).first();
    await expect(planHeader).toBeVisible({ timeout: 10000 });
    console.log(`Confirmed active plan "${targetPlanName}" exists.`);

    // 2. Go to members page and select an inactive member
    console.log('Navigating to members page...');
    await page.goto('https://scorefit-dev.web.app/members');
    await page.waitForTimeout(4000);

    console.log('Filtering by Inactive members...');
    const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
    await inactiveChip.click();
    await page.waitForTimeout(3000);

    // Get the name of the first inactive member to track/verify
    const firstInactiveRow = page.locator('.MuiDataGrid-row').first();
    await expect(firstInactiveRow).toBeVisible({ timeout: 10000 });

    const memberName = await firstInactiveRow.locator('.MuiDataGrid-cell').first().textContent() || 'Inactive Member';
    // Clean name: extract only alphabetical characters to avoid phone numbers
    const cleanedMemberName = memberName.replace(/[0-9]/g, '').trim();
    console.log(`Selected inactive member: "${cleanedMemberName}"`);

    // 3. Sell the plan to this member
    console.log('Initiating sale flow...');
    const sellButton = firstInactiveRow.locator('button[aria-label="Sell"]').first();
    await sellButton.click();
    await page.waitForTimeout(3000);

    // Click the target plan card
    console.log(`Selecting plan "${targetPlanName}"...`);
    const planCard = page.getByText(targetPlanName, { exact: true }).first();
    await planCard.click();
    await page.waitForTimeout(1000);

    // Click "Add Subscription to Cart"
    console.log('Adding subscription to cart...');
    const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
    await addToCartButton.click();
    await page.waitForTimeout(2000);

    // Choose PARTIAL payment option
    console.log('Selecting PARTIAL payment...');
    const partialBtn = page.getByRole('button', { name: 'Partial', exact: true });
    await partialBtn.click();
    await page.waitForTimeout(2000);

    // Input partial paid amount (e.g. ₹3,000 out of ₹6,000)
    console.log('Entering partial payment amount (3000)...');
    const paidAmountInput = page.getByRole('spinbutton', { name: 'Amount (₹)', exact: true });
    await paidAmountInput.clear();
    await paidAmountInput.fill('3000');
    await page.waitForTimeout(1000);

    // Complete the sale
    console.log('Completing sale transaction...');
    const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
    await completeSaleBtn.click();

    // Wait for checkout receipt modal and click Done
    console.log('Waiting for receipt screen...');
    const doneBtn = page.getByRole('button', { name: 'Done', exact: true });
    await expect(doneBtn).toBeVisible({ timeout: 20000 });
    await doneBtn.click();
    await page.waitForTimeout(3000);

    // 4. Go to order page and verify paid amount & due amount
    console.log('Navigating to orders page...');
    await page.goto(config.urls.orders);
    await page.waitForTimeout(5000);

    const latestOrderRow = page.locator('.MuiDataGrid-row').first();
    await expect(latestOrderRow).toBeVisible({ timeout: 10000 });

    console.log('Verifying order status in table row...');
    const rowText = await latestOrderRow.textContent();
    expect(rowText).toContain(cleanedMemberName.slice(0, 12));
    expect(rowText).toContain('partially_paid');
    expect(rowText).toContain('₹6,000');
    expect(rowText).toContain('due ₹3,000');

    // 5. Open Invoice Preview and verify
    console.log('Opening Invoice Preview...');
    const viewInvoiceBtn = latestOrderRow.locator('button[aria-label="View invoice"]').first();
    await expect(viewInvoiceBtn).toBeVisible({ timeout: 10000 });
    await viewInvoiceBtn.click();
    await page.waitForTimeout(3000);

    const invoiceModal = page.getByRole('dialog', { name: 'Invoice Preview' });
    await expect(invoiceModal).toBeVisible({ timeout: 15000 });
    await expect(invoiceModal).toContainText('₹6000'); // Subtotal/Total
    await expect(invoiceModal).toContainText('₹3000'); // Paid amount

    const closeBtn = invoiceModal.locator('button[aria-label="Close"]').or(page.getByRole('button', { name: /Close|cancel|x/i })).first();
    await closeBtn.click();
    await page.waitForTimeout(2000);

    // 6. Click row to open details modal/drawer
    console.log('Opening order details...');
    await latestOrderRow.click();
    await page.waitForTimeout(3000);

    console.log('Asserting paid and due amounts in order details...');
    const detailsContainer = page.locator('body');
    await expect(detailsContainer).toContainText('3,000');

    // Close the details modal/drawer
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    console.log('E2E Sale Flow and Verification completed successfully!');
  });

  test('TC-POS-ORDER-02: Choose Plan, Sell with Unpaid Payment, Verify Order and Invoice Preview', async ({ page }) => {
    test.setTimeout(90000);

    // 1. Choose an active plan from the Plans page
    console.log('Navigating to plans page to choose an active plan...');
    await page.goto('https://scorefit-dev.web.app/plans');
    await page.waitForTimeout(4000);

    const targetPlanName = 'Unisex Gym Plan';
    const planHeader = page.getByText(targetPlanName).first();
    await expect(planHeader).toBeVisible({ timeout: 10000 });

    // 2. Go to members page and select an inactive member
    console.log('Navigating to members page...');
    await page.goto('https://scorefit-dev.web.app/members');
    await page.waitForTimeout(4000);

    console.log('Filtering by Inactive members...');
    const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
    await inactiveChip.click();
    await page.waitForTimeout(3000);

    const firstInactiveRow = page.locator('.MuiDataGrid-row').first();
    await expect(firstInactiveRow).toBeVisible({ timeout: 10000 });

    const memberName = await firstInactiveRow.locator('.MuiDataGrid-cell').first().textContent() || 'Inactive Member';
    const cleanedMemberName = memberName.replace(/[0-9]/g, '').trim();
    console.log(`Selected inactive member: "${cleanedMemberName}"`);

    // 3. Sell the plan to this member
    console.log('Initiating sale flow...');
    const sellButton = firstInactiveRow.locator('button[aria-label="Sell"]').first();
    await sellButton.click();
    await page.waitForTimeout(3000);

    const planCard = page.getByText(targetPlanName, { exact: true }).first();
    await planCard.click();
    await page.waitForTimeout(1000);

    const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
    await addToCartButton.click();
    await page.waitForTimeout(2000);

    // Choose UNPAID payment option
    console.log('Selecting UNPAID payment...');
    const unpaidBtn = page.getByRole('button', { name: 'Unpaid', exact: true });
    await unpaidBtn.click();
    await page.waitForTimeout(2000);

    // Complete the sale
    console.log('Completing sale transaction...');
    const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
    await completeSaleBtn.click();

    // Wait for checkout receipt modal and click Done
    console.log('Waiting for receipt screen...');
    const doneBtn = page.getByRole('button', { name: 'Done', exact: true });
    await expect(doneBtn).toBeVisible({ timeout: 20000 });
    await doneBtn.click();
    await page.waitForTimeout(3000);

    // 4. Go to order page and verify paid amount & due amount
    console.log('Navigating to orders page...');
    await page.goto(config.urls.orders);
    await page.waitForTimeout(5000);

    const latestOrderRow = page.locator('.MuiDataGrid-row').first();
    await expect(latestOrderRow).toBeVisible({ timeout: 10000 });

    console.log('Verifying order status in table row...');
    const rowText = await latestOrderRow.textContent();
    expect(rowText).toContain(cleanedMemberName.slice(0, 12));
    expect(rowText).toContain('unpaid');
    expect(rowText).toContain('₹6,000');
    expect(rowText).toContain('due ₹6,000');

    // 5. Open Invoice Preview and verify
    console.log('Opening Invoice Preview...');
    const viewInvoiceBtn = latestOrderRow.locator('button[aria-label="View invoice"]').first();
    await expect(viewInvoiceBtn).toBeVisible({ timeout: 10000 });
    await viewInvoiceBtn.click();
    await page.waitForTimeout(3000);

    const invoiceModal = page.getByRole('dialog', { name: 'Invoice Preview' });
    await expect(invoiceModal).toBeVisible({ timeout: 15000 });
    await expect(invoiceModal).toContainText('₹6000'); // Total payable
    await expect(invoiceModal).toContainText('due ₹6000');

    const closeBtn = invoiceModal.locator('button[aria-label="Close"]').or(page.getByRole('button', { name: /Close|cancel|x/i })).first();
    await closeBtn.click();
    await page.waitForTimeout(2000);

    // 6. Click row to open details modal/drawer
    console.log('Opening order details...');
    await latestOrderRow.click();
    await page.waitForTimeout(3000);

    console.log('Asserting paid and due amounts in order details...');
    const detailsContainer = page.locator('body');
    await expect(detailsContainer).toContainText('6,000');

    // Close the details modal/drawer
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    console.log('E2E Sale Flow and Verification completed successfully!');
  });

  test('TC-POS-ORDER-03: Choose Plan, Sell with Flat Discount, Verify Order and Invoice Preview', async ({ page }) => {
    test.setTimeout(90000);

    // 1. Choose an active plan from the Plans page
    console.log('Navigating to plans page to choose an active plan...');
    await page.goto('https://scorefit-dev.web.app/plans');
    await page.waitForTimeout(4000);

    const targetPlanName = 'Unisex Gym Plan';
    const planHeader = page.getByText(targetPlanName).first();
    await expect(planHeader).toBeVisible({ timeout: 10000 });

    // 2. Go to members page and select an inactive member
    console.log('Navigating to members page...');
    await page.goto('https://scorefit-dev.web.app/members');
    await page.waitForTimeout(4000);

    console.log('Filtering by Inactive members...');
    const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
    await inactiveChip.click();
    await page.waitForTimeout(3000);

    const firstInactiveRow = page.locator('.MuiDataGrid-row').first();
    await expect(firstInactiveRow).toBeVisible({ timeout: 10000 });

    const memberName = await firstInactiveRow.locator('.MuiDataGrid-cell').first().textContent() || 'Inactive Member';
    const cleanedMemberName = memberName.replace(/[0-9]/g, '').trim();
    console.log(`Selected inactive member: "${cleanedMemberName}"`);

    // 3. Sell the plan to this member
    console.log('Initiating sale flow...');
    const sellButton = firstInactiveRow.locator('button[aria-label="Sell"]').first();
    await sellButton.click();
    await page.waitForTimeout(3000);

    const planCard = page.getByText(targetPlanName, { exact: true }).first();
    await planCard.click();
    await page.waitForTimeout(1000);

    const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
    await addToCartButton.click();
    await page.waitForTimeout(2000);

    // Apply flat discount of ₹1,000
    console.log('Applying flat discount of ₹1000...');
    const flatDiscountBtn = page.locator('button[aria-label="Discount amount"]');
    await flatDiscountBtn.click();
    await page.waitForTimeout(1000);

    const discountInput = page.getByRole('spinbutton', { name: 'Discount Amount (₹)', exact: true });
    await discountInput.clear();
    await discountInput.fill('1000');
    await page.waitForTimeout(1000);

    // Click "Full paid" payment option
    console.log('Selecting Full paid...');
    const fullPaidBtn = page.getByRole('button', { name: 'Full paid', exact: true });
    await fullPaidBtn.click();
    await page.waitForTimeout(2000);

    // Complete the sale (total price should be ₹5,000)
    console.log('Completing sale transaction...');
    const completeSaleBtn = page.locator('button:has-text("Complete Sale")').first();
    await completeSaleBtn.click();

    // Wait for checkout receipt modal and click Done
    console.log('Waiting for receipt screen...');
    const doneBtn = page.getByRole('button', { name: 'Done', exact: true });
    await expect(doneBtn).toBeVisible({ timeout: 20000 });
    await doneBtn.click();
    await page.waitForTimeout(3000);

    // 4. Go to order page and verify paid amount
    console.log('Navigating to orders page...');
    await page.goto(config.urls.orders);
    await page.waitForTimeout(5000);

    const latestOrderRow = page.locator('.MuiDataGrid-row').first();
    await expect(latestOrderRow).toBeVisible({ timeout: 10000 });

    console.log('Verifying order status in table row...');
    const rowText = await latestOrderRow.textContent();
    expect(rowText).toContain(cleanedMemberName.slice(0, 12));
    expect(rowText).toContain('paid');
    expect(rowText).toContain('₹5,000');

    // 5. Open Invoice Preview and verify
    console.log('Opening Invoice Preview...');
    const viewInvoiceBtn = latestOrderRow.locator('button[aria-label="View invoice"]').first();
    await expect(viewInvoiceBtn).toBeVisible({ timeout: 10000 });
    await viewInvoiceBtn.click();
    await page.waitForTimeout(3000);

    const invoiceModal = page.getByRole('dialog', { name: 'Invoice Preview' });
    await expect(invoiceModal).toBeVisible({ timeout: 15000 });
    await expect(invoiceModal).toContainText('₹5000'); // Total paid amount

    const closeBtn = invoiceModal.locator('button[aria-label="Close"]').or(page.getByRole('button', { name: /Close|cancel|x/i })).first();
    await closeBtn.click();
    await page.waitForTimeout(2000);

    // 6. Click row to open details modal/drawer
    console.log('Opening order details...');
    await latestOrderRow.click();
    await page.waitForTimeout(3000);

    console.log('Asserting paid amount in order details...');
    const detailsContainer = page.locator('body');
    await expect(detailsContainer).toContainText('5,000');

    // Close the details modal/drawer
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    console.log('E2E Sale Flow and Verification completed successfully!');
  });

});
