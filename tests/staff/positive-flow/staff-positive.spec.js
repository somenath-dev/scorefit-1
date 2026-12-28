const { test, expect } = require('@playwright/test');
const config = require('./staff-config.js');

test.describe('Staff Management Positive E2E Flow', () => {

  test('TC-POS-STAFF-01: Verify successful staff creation and listing', async ({ page }) => {
    test.setTimeout(90000);

    await test.step('Log in to ScoreFit', async () => {
      await page.goto(config.urls.signin);

      const emailInput = page.getByPlaceholder('name@example.com');
      await expect(emailInput).toBeVisible({ timeout: 15000 });
      await emailInput.fill(config.credentials.email);

      const passwordInput = page.getByPlaceholder('******');
      await passwordInput.fill(config.credentials.password);

      await page.getByRole('button', { name: 'Sign in', exact: true }).click();

      await page.waitForURL((url) => !url.pathname.includes('/signin'), { timeout: 25000 });
    });

    await test.step('Ensure Main Branch and navigate to Staff page', async () => {
      const branchSwitcher = page.getByRole('button', { name: /Current branch:/i });
      if (await branchSwitcher.isVisible({ timeout: 5000 }).catch(() => false)) {
        const currentBranch = (await branchSwitcher.getAttribute('aria-label')) || (await branchSwitcher.textContent()) || '';
        if (!/Main Branch/i.test(currentBranch)) {
          await branchSwitcher.click();
          await page.getByRole('menuitem', { name: /Main Branch/i }).first().click();
        }
      }

      await page.goto(config.urls.staff);
      await expect(page.getByRole('button', { name: 'Add Staff', exact: true })).toBeVisible({ timeout: 15000 });
    });

    const dialog = page.getByRole('dialog');

    await test.step('Open Add Staff dialog and fill required details', async () => {
      await page.getByRole('button', { name: 'Add Staff', exact: true }).click();
      await expect(dialog).toBeVisible({ timeout: 10000 });
      await expect(dialog.getByRole('heading', { name: 'Add Staff' })).toBeVisible({ timeout: 10000 });

      const nameInput = dialog.getByRole('textbox', { name: 'Name' });
      await expect(nameInput).toBeVisible({ timeout: 5000 });
      await nameInput.fill(config.staff.name);

      const phoneInput = dialog.getByRole('textbox', { name: 'Phone' });
      await phoneInput.fill(config.staff.phone);

      await dialog.getByRole('combobox', { name: /^Role/ }).click();
      const roleOption = page.getByRole('option', { name: new RegExp(`^${config.staff.role}$`, 'i') }).first();
      await expect(roleOption).toBeVisible({ timeout: 5000 });
      await roleOption.click();
    });

    await test.step('Click Save and Continue, then click Skip payroll on the next dialog', async () => {
      const saveAndContinueBtn = dialog.getByRole('button', { name: 'Save and Continue', exact: true });
      await expect(saveAndContinueBtn).toBeEnabled({ timeout: 5000 });
      await saveAndContinueBtn.click();

      const skipPayrollBtn = dialog.getByRole('button', { name: 'Skip payroll', exact: true });
      await expect(skipPayrollBtn).toBeVisible({ timeout: 15000 });
      await skipPayrollBtn.click();

      await expect(dialog).toBeHidden({ timeout: 15000 });
    });

    await test.step('Verify newly created staff appears in the Staff directory', async () => {
      const searchStaffInput = page.getByPlaceholder('Search staff...');
      await expect(searchStaffInput).toBeVisible({ timeout: 10000 });
      await searchStaffInput.fill(config.staff.name);

      await expect(page.getByRole('grid').getByText(config.staff.name)).toBeVisible({ timeout: 15000 });
    });
  });

});
