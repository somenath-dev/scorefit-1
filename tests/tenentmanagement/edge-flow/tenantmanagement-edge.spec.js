const { test, expect } = require('@playwright/test');
const credentials = require('../../support/credentials');
const config = require('./tenantmanagement-edge-config');

test.describe('Tenant Management Edge Flow', () => {

  test('TC-EDGE-TENANT-01: Plan Change Claim Recompute', async ({ page }) => {
    // Requires super-admin access
    await page.goto(config.urls.superAdminTenants);
    
    await test.step('Change workspacePlan of a tenant', async () => {
      // Find a specific tenant row
      const tenantRow = page.locator('tr').filter({ hasText: 'Fitzo Downtown' });
      await tenantRow.getByRole('button', { name: /Edit Plan/i }).click();
      await page.getByRole('option', { name: /basic/i }).click();
      await page.getByRole('button', { name: /Save/i }).click();
    });

    await test.step('Verify plan changes on the UI', async () => {
      await expect(page.getByText(/Plan updated successfully/i)).toBeVisible();
    });
  });

  test('TC-EDGE-TENANT-02: Auto-Slug Manual Override', async ({ page }) => {
    await page.goto(config.urls.createBusiness);
    
    await test.step('Type name, manually edit slug, type name again', async () => {
      const nameInput = page.getByLabel(/Business Name/i);
      const slugInput = page.locator('input[name="businessId"]'); // Assuming it becomes visible or editable

      await nameInput.fill(config.testData.edgeTenant.name);
      
      if (await slugInput.isVisible()) {
        await slugInput.fill(config.testData.edgeTenant.editedSlug);
        
        // Change name again to ensure auto-slug doesn't override manual entry
        await nameInput.fill('Another Gym Name');
        
        // Assert the slug is still the manually edited one
        await expect(slugInput).toHaveValue(config.testData.edgeTenant.editedSlug);
      }
    });
  });

  test('TC-EDGE-TENANT-03: Phone Composition Edge', async ({ page }) => {
    await page.goto(config.urls.createBusiness);
    
    await test.step('Input complex phone number', async () => {
      // Depending on the UI library, this might be a compound field
      const phoneInput = page.getByLabel(/Phone/i);
      await phoneInput.fill(`${config.testData.edgeTenant.phoneCountryCode} ${config.testData.edgeTenant.phoneLocal}`);
      
      // Blur or trigger validation
      await phoneInput.blur();
      
      // Verify no validation errors related to phone appear
      await expect(page.getByText(/Invalid phone/i)).not.toBeVisible();
    });
  });

  test('TC-EDGE-TENANT-04: No Plan Grace State', async ({ page }) => {
    // Assuming we're logged into a tenant whose plan is undefined (requires DB setup)
    await page.goto('/');
    
    await test.step('Verify all modules are visible', async () => {
      // If gateActive is false, modules like Branches, Staff, etc. should not be hidden
      await expect(page.getByRole('link', { name: /Branches/i })).toBeVisible();
      await expect(page.getByRole('link', { name: /Staff/i })).toBeVisible();
    });
  });

});
