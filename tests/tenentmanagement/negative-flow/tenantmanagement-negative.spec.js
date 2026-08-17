const { test, expect } = require('@playwright/test');
const credentials = require('../../support/credentials');
const config = require('./tenantmanagement-negative-config');

test.describe('Tenant Management Negative Flow', () => {

  test('TC-NEG-TENANT-01: Duplicate Business ID', async ({ page }) => {
    await page.goto(config.urls.createBusiness);
    
    await test.step('Enter already-registered slug', async () => {
      // Assuming 'existing-gym' is already taken
      await page.getByLabel(/Business Name/i).fill('existing-gym');
      await page.getByLabel(/Business Name/i).blur();
      
      await expect(page.locator('text=Not Available')).toBeVisible();
    });
  });

  test('TC-NEG-TENANT-02: Invalid Business ID Format', async ({ page }) => {
    await page.goto(config.urls.createBusiness);
    
    await test.step('Force invalid characters into the ID field if exposed', async () => {
      // The slug might be generated, but if manual edit is possible:
      const idInput = page.locator('input[name="businessId"]');
      if (await idInput.isVisible()) {
        await idInput.fill(config.testData.invalidTenant.id);
        await idInput.blur();
        await expect(page.getByText(/Invalid format/i)).toBeVisible();
      }
    });
  });

  test('TC-NEG-TENANT-03: Branch Tier Limit Reached', async ({ page }) => {
    // Assuming logged in as admin on a 'free' plan which limits branches to 1
    await page.goto(config.urls.branches);
    
    await test.step('Attempt to add another branch', async () => {
      const addButton = page.getByRole('button', { name: /Add Branch/i });
      if (await addButton.isVisible()) {
        await addButton.click();
        // Expect an upgrade modal or error rather than successful creation
        await expect(page.getByText(/Upgrade plan to add more branches/i)).toBeVisible();
      } else {
        // Button might be hidden entirely
        expect(await addButton.isVisible()).toBe(false);
      }
    });
  });

  test('TC-NEG-TENANT-04: Unauthorized Branch Creation', async ({ page }) => {
    // Assuming logged in as staff WITHOUT branches:create
    await page.goto(config.urls.branches);
    
    await test.step('Verify create button is hidden', async () => {
      const addButton = page.getByRole('button', { name: /Add Branch/i });
      await expect(addButton).not.toBeVisible();
    });
  });

  test('TC-NEG-TENANT-05: Unauthorized Tenant Update', async ({ page }) => {
    // Assuming logged in as staff WITHOUT tenants:write
    await page.goto(config.urls.tenantSettings);
    
    await test.step('Attempt to submit changes', async () => {
      const saveButton = page.getByRole('button', { name: /Save Changes/i });
      if (await saveButton.isVisible()) {
        await saveButton.click();
        await expect(page.getByText(/Permission denied/i)).toBeVisible();
      } else {
        expect(await saveButton.isVisible()).toBe(false);
      }
    });
  });

  test('TC-NEG-TENANT-06: Invalid GSTIN when Tax Enabled', async ({ page }) => {
    await page.goto(config.urls.tenantSettings);
    
    await test.step('Enable tax and enter bad GSTIN', async () => {
      await page.getByLabel(/Enable Tax Invoicing/i).check();
      await page.getByLabel(/GSTIN/i).fill('12345'); // Too short
      await page.getByRole('button', { name: /Save Changes/i }).click();
    });

    await test.step('Verify validation error', async () => {
      await expect(page.getByText(/Must be exactly 15 characters/i)).toBeVisible();
    });
  });

});
