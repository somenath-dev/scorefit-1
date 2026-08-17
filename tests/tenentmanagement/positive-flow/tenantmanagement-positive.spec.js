const { test, expect } = require('@playwright/test');
const credentials = require('../../support/credentials');
const config = require('./tenantmanagement-positive-config');

test.describe('Tenant Management Positive Flow', () => {

  test('TC-POS-TENANT-01: Create Workspace (Owner Onboarding)', async ({ page }) => {
    // Assuming user is authenticated but has no tenant yet
    await page.goto(config.urls.createBusiness);
    
    await test.step('Fill onboarding form', async () => {
      await page.getByLabel(/Business Name/i).fill(config.testData.newTenant.name);
      await page.getByLabel(/Business Type/i).click();
      await page.getByRole('option', { name: config.testData.newTenant.type }).click();
      await page.getByLabel(/Contact Person/i).fill(config.testData.newTenant.contactPerson);
      await page.getByLabel(/Email/i).fill(config.testData.newTenant.email);
      await page.getByLabel(/Phone/i).fill(config.testData.newTenant.phone);
      await page.getByLabel(/Address/i).fill(config.testData.newTenant.address);
    });

    await test.step('Submit and verify creation', async () => {
      await page.getByRole('button', { name: /Create Workspace/i }).click();
      // Should route to dashboard on success
      await expect(page).toHaveURL(config.urls.base + '/');
    });
  });

  test('TC-POS-TENANT-02: Business-ID Availability Check', async ({ page }) => {
    await page.goto(config.urls.createBusiness);
    
    await test.step('Type name and blur to check availability', async () => {
      const nameInput = page.getByLabel(/Business Name/i);
      await nameInput.fill('Unique Gym XYZ');
      await nameInput.blur();
      // Expecting a success/available indicator
      await expect(page.locator('text=Available')).toBeVisible();
    });
  });

  test('TC-POS-TENANT-03: Create Branch', async ({ page }) => {
    // Assuming logged in as admin
    await page.goto(config.urls.branches);
    
    await test.step('Add new branch', async () => {
      await page.getByRole('button', { name: /Add Branch/i }).click();
      await page.getByLabel(/Branch Name/i).fill(config.testData.newBranch.name);
      await page.getByLabel(/Address/i).fill(config.testData.newBranch.address);
      await page.getByLabel(/City/i).fill(config.testData.newBranch.city);
      await page.getByLabel(/State/i).fill(config.testData.newBranch.state);
      await page.getByLabel(/Phone/i).fill(config.testData.newBranch.phone);
      await page.getByRole('button', { name: /Save/i }).click();
    });

    await test.step('Verify branch is listed', async () => {
      await expect(page.getByText(config.testData.newBranch.name)).toBeVisible();
    });
  });

  test('TC-POS-TENANT-04: Create Department', async ({ page }) => {
    await page.goto(config.urls.departments);
    
    await test.step('Add new department', async () => {
      await page.getByRole('button', { name: /Add Department/i }).click();
      await page.getByLabel(/Department Name/i).fill(config.testData.newDepartment.name);
      await page.getByLabel(/Description/i).fill(config.testData.newDepartment.description);
      await page.getByRole('button', { name: /Save/i }).click();
    });

    await test.step('Verify department is listed', async () => {
      await expect(page.getByText(config.testData.newDepartment.name)).toBeVisible();
    });
  });

  test('TC-POS-TENANT-05: Update Tenant Settings', async ({ page }) => {
    await page.goto(config.urls.tenantSettings);
    
    await test.step('Edit settings', async () => {
      await page.getByLabel(/City/i).fill('New City');
      await page.getByRole('button', { name: /Save Changes/i }).click();
    });

    await test.step('Verify persistence', async () => {
      await expect(page.getByText(/Settings updated successfully/i)).toBeVisible();
      await page.reload();
      await expect(page.getByLabel(/City/i)).toHaveValue('New City');
    });
  });

});
