const { test, expect } = require('@playwright/test');
const config = require('./Order_config.js');

test('Inspect checkout drawer options', async ({ page }) => {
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

  // Navigate to members and click Sell
  await page.goto('https://scorefit-dev.web.app/members');
  await page.waitForTimeout(4000);

  const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
  await inactiveChip.click();
  await page.waitForTimeout(3000);

  const firstInactiveRow = page.locator('.MuiDataGrid-row').first();
  const sellButton = firstInactiveRow.locator('button[aria-label="Sell"]').first();
  await sellButton.click();
  await page.waitForTimeout(3000);

  // Click plan card
  const targetPlanName = 'Unisex Gym Plan';
  const planCard = page.getByText(targetPlanName, { exact: true }).first();
  await planCard.click();
  await page.waitForTimeout(1000);

  // Click Add to Cart
  const addToCartButton = page.getByRole('button', { name: 'Add Subscription to Cart', exact: true });
  await addToCartButton.click();
  await page.waitForTimeout(2000);

  // Now, print all buttons/roles inside the checkout drawer
  console.log('--- BUTTONS AND INPUTS DETAIL ---');
  const elements = await page.locator('input, button, [role="button"]').all();
  for (const el of elements) {
    const tagName = await el.evaluate(e => e.tagName.toLowerCase());
    const text = await el.textContent();
    const placeholder = await el.getAttribute('placeholder');
    const type = await el.getAttribute('type');
    const ariaLabel = await el.getAttribute('aria-label');
    const value = await el.getAttribute('value');
    console.log(`Tag: ${tagName} | Text: "${text ? text.trim() : ''}" | Placeholder: "${placeholder}" | Type: "${type}" | AriaLabel: "${ariaLabel}" | Value: "${value}"`);
  }
});
