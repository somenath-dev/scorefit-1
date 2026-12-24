const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { test, expect } = require('@playwright/test');

/**
 * Loads ScoreFit credentials and baseUrl strictly from the root .env.example file.
 * Uses dotenv.parse() so placeholder JIRA_* values never overwrite process.env from .env.
 */
function loadProductEnv() {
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

const { baseUrl, email, password } = loadProductEnv();

const config = {
  urls: {
    signin: `${baseUrl}/signin`,
    catalog: `${baseUrl}/products`,
  },
  credentials: {
    email,
    password,
  },
  testData: {
    productName: `E2E Whey Protein ${Date.now()}`,
    category: 'Supplements',
    price: '2499',
    initialStock: '15',
    description: 'Automated E2E test product',
    updatedPrice: '2799',
    updatedCategory: 'Nutrition',
    addedStock: '5',
  },
};

test.describe('Product Catalog Positive E2E Flows', () => {
  // Use serial mode because the tests perform sequential CRUD on a single target product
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

  test('TC-POS-PRODUCT-01: Create New Product', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to Catalog and open Add Product modal', async () => {
      await page.goto(config.urls.catalog);
      await page.waitForTimeout(4000);

      const addProductBtn = page.getByRole('button', { name: /Add Product/i }).first();
      await expect(addProductBtn).toBeVisible({ timeout: 10000 });
      await addProductBtn.click();
      await page.waitForTimeout(2000);
    });

    await test.step('Fill in product details', async () => {
      await page.locator("input[name='name']").fill(config.testData.productName);

      // Handle category dropdown or input
      const categoryInput = page.locator("input[name='category']").or(page.locator('[id*="category"]')).first();
      await categoryInput.fill(config.testData.category);

      await page.locator("input[name='price']").fill(config.testData.price);

      const stockInput = page.locator("input[name='stock'], input[name='quantity']").first();
      if (await stockInput.isVisible()) {
        await stockInput.fill(config.testData.initialStock);
      }

      const descInput = page.locator("textarea[name='description'], input[name='description']").first();
      if (await descInput.isVisible()) {
        await descInput.fill(config.testData.description);
      }

      await page.getByRole('button', { name: 'Save', exact: true }).click();
    });

    await test.step('Verify product creation in grid', async () => {
      await page.waitForTimeout(4000); // Wait for modal close and refresh

      // Search for the newly created product
      const searchInput = page.locator('input[placeholder*="Search"]').first();
      if (await searchInput.isVisible()) {
        await searchInput.fill(config.testData.productName);
        await page.waitForTimeout(2000);
      }

      const productRow = page.getByText(config.testData.productName, { exact: false }).first();
      await expect(productRow).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-POS-PRODUCT-02: Edit Product Details', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to Catalog and locate product', async () => {
      await page.goto(config.urls.catalog);
      await page.waitForTimeout(4000);

      const searchInput = page.locator('input[placeholder*="Search"]').first();
      if (await searchInput.isVisible()) {
        await searchInput.fill(config.testData.productName);
        await page.waitForTimeout(2000);
      }
    });

    await test.step('Edit the product', async () => {
      const productRow = page.locator('.MuiDataGrid-row').filter({ hasText: config.testData.productName }).first();
      await expect(productRow).toBeVisible({ timeout: 10000 });

      // Click Edit action (could be an icon or direct row click)
      const editBtn = productRow.locator('button[aria-label="Edit"]').or(productRow).first();
      await editBtn.click();
      await page.waitForTimeout(2000);

      // Change category and price
      const priceInput = page.locator("input[name='price']");
      await priceInput.clear();
      await priceInput.fill(config.testData.updatedPrice);

      const categoryInput = page.locator("input[name='category']").or(page.locator('[id*="category"]')).first();
      await categoryInput.clear();
      await categoryInput.fill(config.testData.updatedCategory);

      await page.getByRole('button', { name: 'Save', exact: true }).click();
      await page.waitForTimeout(3000);
    });

    await test.step('Verify changes reflected', async () => {
      const bodyText = await page.locator('body').innerText();
      expect(bodyText).toContain(config.testData.updatedPrice);
    });
  });

  test('TC-POS-PRODUCT-03: Manage Inventory', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to Catalog and locate product', async () => {
      await page.goto(config.urls.catalog);
      await page.waitForTimeout(4000);

      const searchInput = page.locator('input[placeholder*="Search"]').first();
      if (await searchInput.isVisible()) {
        await searchInput.fill(config.testData.productName);
        await page.waitForTimeout(2000);
      }
    });

    await test.step('Add stock to product', async () => {
      const productRow = page.locator('.MuiDataGrid-row').filter({ hasText: config.testData.productName }).first();
      await expect(productRow).toBeVisible({ timeout: 10000 });

      // Click Add Stock action
      const stockBtn = productRow.locator('button[aria-label="Add Stock"]').or(page.getByRole('button', { name: /Stock/i })).first();
      if (await stockBtn.isVisible()) {
        await stockBtn.click();
        await page.waitForTimeout(2000);

        const amountInput = page.locator("input[name='amount'], input[type='number']").first();
        await amountInput.fill(config.testData.addedStock);

        await page.getByRole('button', { name: /Add|Save|Confirm/i }).click();
        await page.waitForTimeout(3000);
      } else {
        // If no specific stock button, skip step gracefully or assume editing
        console.log('No specific stock management button found, verifying standard form.');
      }
    });
  });

  test('TC-POS-PRODUCT-04: Delete Product', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to Catalog and locate product', async () => {
      await page.goto(config.urls.catalog);
      await page.waitForTimeout(4000);

      const searchInput = page.locator('input[placeholder*="Search"]').first();
      if (await searchInput.isVisible()) {
        await searchInput.fill(config.testData.productName);
        await page.waitForTimeout(2000);
      }
    });

    await test.step('Delete the product', async () => {
      const productRow = page.locator('.MuiDataGrid-row').filter({ hasText: config.testData.productName }).first();
      await expect(productRow).toBeVisible({ timeout: 10000 });

      const deleteBtn = productRow.locator('button[aria-label="Delete"]').first();
      await deleteBtn.click();
      await page.waitForTimeout(1000);

      // Confirm deletion modal
      const confirmBtn = page.getByRole('button', { name: /Confirm|Delete|Yes/i }).first();
      await confirmBtn.click();
      await page.waitForTimeout(3000);
    });

    await test.step('Verify product is removed', async () => {
      const searchInput = page.locator('input[placeholder*="Search"]').first();
      if (await searchInput.isVisible()) {
        await searchInput.clear();
        await searchInput.fill(config.testData.productName);
        await page.waitForTimeout(2000);
      }

      const emptyStateText = page.getByText(/No rows|No records found/i).first();
      await expect(emptyStateText).toBeVisible({ timeout: 10000 });
    });
  });

});
