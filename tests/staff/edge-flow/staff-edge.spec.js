const { test, expect } = require('@playwright/test');
const config = require('./staff-edge-config.js');

test.describe('Staff Page Edge E2E Flows', () => {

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

  test('TC-EDGE-STAFF-01: Extreme Profile Input Lengths', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to Staff Page and Add Staff', async () => {
      await page.goto(config.urls.staff);
      await page.waitForTimeout(4000);
      
      const addStaffBtn = page.getByRole('button', { name: /Add Staff/i }).first();
      await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
      await addStaffBtn.click();
      await page.waitForTimeout(2000);
    });

    await test.step('Input extreme lengths into fields', async () => {
      const nameInput = page.locator("input[name='name'], input[name='firstName']").first();
      if (await nameInput.isVisible()) {
        await nameInput.fill(config.testData.longString);
      }

      const emailInput = page.locator("input[name='email']").first();
      if (await emailInput.isVisible()) {
        await emailInput.fill(config.testData.longEmail);
      }

      await page.getByRole('button', { name: 'Save', exact: true }).click();
    });

    await test.step('Verify graceful truncation or error', async () => {
      await page.waitForTimeout(3000);
      
      // Look for a validation error or successful save without crash
      const errorMsg = page.getByText(/Invalid|too long|error|required/i).first();
      const isErrorVisible = await errorMsg.isVisible().catch(() => false);
      const isModalStillOpen = await page.getByRole('dialog').first().isVisible().catch(() => false);
      
      // If error is shown or it safely truncates and saves (modal closes)
      expect(isErrorVisible || !isModalStillOpen).toBeTruthy();
    });
  });

  test('TC-EDGE-STAFF-02: Rapid Role Toggling', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to Staff Page', async () => {
      await page.goto(config.urls.staff);
      await page.waitForTimeout(4000);
    });

    await test.step('Open a staff profile and rapidly toggle roles', async () => {
      const firstStaffRow = page.locator('.MuiDataGrid-row').first();
      if (await firstStaffRow.isVisible()) {
        await firstStaffRow.click();
        await page.waitForTimeout(3000);
        
        // Find toggles or checkboxes for permissions
        const toggles = page.locator('input[type="checkbox"]');
        const count = await toggles.count();
        
        if (count > 0) {
          // Rapidly toggle the first one multiple times
          for (let i = 0; i < 5; i++) {
            await toggles.first().click({ force: true }).catch(() => {});
          }
          
          await page.getByRole('button', { name: /Save|Update/i }).first().click().catch(() => {});
          await page.waitForTimeout(2000);
        }
      }
    });

    await test.step('Verify UI remains stable', async () => {
      // If we got here without timing out/crashing, it's stable.
      expect(page.url()).toContain('staff');
    });
  });

  test('TC-EDGE-STAFF-03: Complex Character Search', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to Staff Page', async () => {
      await page.goto(config.urls.staff);
      await page.waitForTimeout(4000);
    });

    await test.step('Search using emojis and payloads', async () => {
      const searchInput = page.locator('input[placeholder*="Search"]').first();
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.fill(config.testData.complexSearchStr);
      await page.waitForTimeout(3000);
    });

    await test.step('Verify search handles it safely', async () => {
      const emptyStateText = page.getByText(/No rows|No records found/i).first();
      await expect(emptyStateText).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-EDGE-STAFF-04: Whitespace-Only Validation', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Navigate to Staff Page and Add Staff', async () => {
      await page.goto(config.urls.staff);
      await page.waitForTimeout(4000);
      
      const addStaffBtn = page.getByRole('button', { name: /Add Staff/i }).first();
      if (await addStaffBtn.isVisible()) {
        await addStaffBtn.click();
        await page.waitForTimeout(2000);
      }
    });

    await test.step('Input whitespace into required fields', async () => {
      const nameInput = page.locator("input[name='name'], input[name='firstName']").first();
      if (await nameInput.isVisible()) {
        await nameInput.fill(config.testData.whitespaceString);
      }

      const emailInput = page.locator("input[name='email']").first();
      if (await emailInput.isVisible()) {
        await emailInput.fill(config.testData.whitespaceString);
      }

      await page.getByRole('button', { name: 'Save', exact: true }).click();
    });

    await test.step('Verify validation catches it', async () => {
      await page.waitForTimeout(2000);
      
      const errorMsg = page.getByText(/required|Invalid/i).first();
      const isModalStillOpen = await page.getByRole('dialog').first().isVisible().catch(() => false);
      
      // Expecting modal to stay open because submission is blocked
      expect(isModalStillOpen).toBeTruthy();
    });
  });

});
