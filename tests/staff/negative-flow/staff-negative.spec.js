const { test, expect } = require('@playwright/test');
const config = require('./staff-config.js');

test.describe('Staff Management Negative E2E Flow', () => {

  test.beforeEach(async ({ page }, testInfo) => {
    testInfo.setTimeout(60000);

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
  });

  async function openAddStaffDialog(page) {
    await page.getByRole('button', { name: 'Add Staff', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByRole('heading', { name: 'Add Staff' })).toBeVisible({ timeout: 10000 });
    return dialog;
  }

  async function selectRole(dialog, page, roleName) {
    await dialog.getByRole('combobox', { name: /^Role/ }).click();
    const roleOption = page.getByRole('option', { name: new RegExp(`^${roleName}$`, 'i') }).first();
    await expect(roleOption).toBeVisible({ timeout: 5000 });
    await roleOption.click();
  }

  test('TC-NEG-STAFF-01: Missing Staff Name', async ({ page }) => {
    const dialog = await openAddStaffDialog(page);

    await test.step('Leave Name empty, fill Phone and Role, and click Save and Continue', async () => {
      const phoneInput = dialog.getByRole('textbox', { name: 'Phone' });
      await expect(phoneInput).toBeVisible({ timeout: 5000 });
      await phoneInput.fill(config.staff.validPhone);

      await selectRole(dialog, page, config.staff.role);

      const saveAndContinueBtn = dialog.getByRole('button', { name: 'Save and Continue', exact: true });
      await expect(saveAndContinueBtn).toBeEnabled({ timeout: 5000 });
      await saveAndContinueBtn.click();
    });

    await test.step('Verify Name validation error is shown and dialog stays open', async () => {
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText(/Name is required/i)).toBeVisible({ timeout: 5000 });
    });
  });

  test('TC-NEG-STAFF-02: Invalid Phone Length', async ({ page }) => {
    const dialog = await openAddStaffDialog(page);

    await test.step('Fill Name, 9-digit Phone, and Role, and click Save and Continue', async () => {
      const nameInput = dialog.getByRole('textbox', { name: 'Name' });
      await expect(nameInput).toBeVisible({ timeout: 5000 });
      await nameInput.fill(config.staff.validName);

      const phoneInput = dialog.getByRole('textbox', { name: 'Phone' });
      await phoneInput.fill(config.staff.shortPhone);

      await selectRole(dialog, page, config.staff.role);

      const saveAndContinueBtn = dialog.getByRole('button', { name: 'Save and Continue', exact: true });
      await expect(saveAndContinueBtn).toBeEnabled({ timeout: 5000 });
      await saveAndContinueBtn.click();
    });

    await test.step('Verify Phone validation error is shown and dialog stays open', async () => {
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText(/Phone must be exactly 10 digits/i)).toBeVisible({ timeout: 5000 });
    });
  });

  test('TC-NEG-STAFF-03: Invalid Staff Email Format', async ({ page }) => {
    const dialog = await openAddStaffDialog(page);
    let emailInput;

    await test.step('Fill Name, Phone, Role, enable login invite, enter invalid Email, and click Save and Continue', async () => {
      const nameInput = dialog.getByRole('textbox', { name: 'Name' });
      await expect(nameInput).toBeVisible({ timeout: 5000 });
      await nameInput.fill(config.staff.validName);

      await dialog.getByRole('textbox', { name: 'Phone' }).fill(config.staff.validPhone);
      await selectRole(dialog, page, config.staff.role);

      const loginInviteCheckbox = dialog.getByRole('checkbox', { name: 'Send a login invite after saving' });
      await expect(loginInviteCheckbox).toBeVisible({ timeout: 5000 });
      await loginInviteCheckbox.check();

      emailInput = dialog.getByRole('textbox', { name: 'Email Address' });
      await expect(emailInput).toBeVisible({ timeout: 5000 });
      await emailInput.fill(config.staff.invalidEmail);

      const saveAndContinueBtn = dialog.getByRole('button', { name: 'Save and Continue', exact: true });
      await expect(saveAndContinueBtn).toBeEnabled({ timeout: 5000 });
      await saveAndContinueBtn.click();
    });

    await test.step('Verify Email validation error or native validity check', async () => {
      await expect(dialog).toBeVisible();
      const errorMsg = dialog.getByText(/Please enter a valid email address/i);
      await expect(errorMsg).toBeVisible({ timeout: 5000 }).catch(async () => {
        const emailValidity = await emailInput.evaluate((el) => el.validity.valid);
        expect(emailValidity).toBe(false);
      });
    });
  });

});
