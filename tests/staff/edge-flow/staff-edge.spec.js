const { test, expect } = require('@playwright/test');
const config = require('./staff-edge-config.js');

function buildUniqueStaffIdentity(prefix) {
  const suffix = `${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
  return {
    name: `${prefix} ${suffix}`,
    phone: `9876${suffix}`,
  };
}

async function openAddStaffDialog(page) {
  const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
  await expect(addStaffBtn).toBeVisible({ timeout: 15000 });
  await expect(addStaffBtn).toBeEnabled({ timeout: 10000 });
  await addStaffBtn.click();

  const dialog = page.getByRole('dialog').first();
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

async function fillStep1Required(dialog, page, { name, phone, role }) {
  const nameInput = dialog.getByRole('textbox', { name: 'Name' });
  await expect(nameInput).toBeVisible({ timeout: 5000 });
  await nameInput.fill(name);

  await dialog.getByRole('textbox', { name: 'Phone' }).fill(phone);
  await selectRole(dialog, page, role);
}

async function clearSearchIfPresent(page) {
  const clearBtn = page.getByRole('button', { name: 'Clear search' });
  if (await clearBtn.isVisible().catch(() => false)) {
    await clearBtn.click();
  }
}

async function archiveAndDeleteStaff(page, staffName) {
  if (!staffName) return;

  // Dismiss any open dialog (or skip payroll if still in onboarding)
  const openDialog = page.getByRole('dialog').last();
  if (await openDialog.isVisible().catch(() => false)) {
    const skipPayrollBtn = openDialog.getByRole('button', { name: 'Skip payroll', exact: true });
    if (await skipPayrollBtn.isVisible().catch(() => false)) {
      await skipPayrollBtn.click().catch(() => {});
    } else {
      const closeBtn = openDialog.getByRole('button', { name: 'Close', exact: true });
      if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click().catch(() => {});
      } else {
        await page.keyboard.press('Escape').catch(() => {});
      }
    }
    await openDialog.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }

  if (!page.url().includes('/staff')) {
    await page.goto(config.urls.staff);
  }

  const statusGroup = page.getByRole('radiogroup', { name: 'Staff status' });
  const searchInput = page.getByRole('textbox', { name: 'Search staff...' });
  const grid = page.getByRole('grid');

  // 1. Archive from Active/Inactive (All tab) if present
  await statusGroup.getByRole('radio', { name: /^All/ }).click().catch(() => {});
  await clearSearchIfPresent(page);
  await searchInput.fill(staffName);

  const activeRow = grid.getByRole('row').filter({ hasText: staffName }).first();
  if (await activeRow.waitFor({ state: 'visible', timeout: 4000 }).then(() => true).catch(() => false)) {
    const moreItem = activeRow.getByRole('menuitem', { name: 'more' });
    if (await moreItem.isVisible().catch(() => false)) {
      await moreItem.click();
      await page.getByRole('menu', { name: 'more' }).getByRole('menuitem', { name: 'Archive' }).click();
      const archiveDialog = page.getByRole('dialog', { name: 'Archive staff' });
      await expect(archiveDialog).toBeVisible({ timeout: 5000 });
      await archiveDialog.getByRole('button', { name: 'Archive', exact: true }).click();
      await expect(archiveDialog).toBeHidden({ timeout: 10000 });
    }
  }

  // 2. Permanently delete from Archived tab if present
  await statusGroup.getByRole('radio', { name: /^Archived/ }).click().catch(() => {});
  await clearSearchIfPresent(page);
  await searchInput.fill(staffName);

  const archivedRow = grid.getByRole('row').filter({ hasText: staffName }).first();
  if (await archivedRow.waitFor({ state: 'visible', timeout: 4000 }).then(() => true).catch(() => false)) {
    const moreItem = archivedRow.getByRole('menuitem', { name: 'more' });
    if (await moreItem.isVisible().catch(() => false)) {
      await moreItem.click();
      await page.getByRole('menu', { name: 'more' }).getByRole('menuitem', { name: 'Delete permanently' }).click();
      const deleteDialog = page.getByRole('dialog', { name: 'Delete permanently' });
      await expect(deleteDialog).toBeVisible({ timeout: 5000 });
      await deleteDialog.getByRole('button', { name: 'Delete permanently', exact: true }).click();
      await expect(deleteDialog).toBeHidden({ timeout: 10000 });
    }
  }

  await clearSearchIfPresent(page);
  await statusGroup.getByRole('radio', { name: /^All/ }).click().catch(() => {});
}

test.describe('Staff Page Edge E2E Flows', () => {
  // Serial because Main Branch enforces a 10-staff Growth Plan quota across tests
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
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
      if (await branchSwitcher.isVisible().catch(() => false)) {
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

  test('TC-EDGE-STAFF-01: Extreme Profile Input Lengths', async ({ page }) => {
    const { phone } = buildUniqueStaffIdentity('E2E Long');
    let createdLongName = false;

    try {
      const dialog = await openAddStaffDialog(page);

      await test.step('Input 260-char Name, valid Phone/Role, and 252-char Email', async () => {
        const nameInput = dialog.getByRole('textbox', { name: 'Name' });
        await nameInput.fill(config.testData.longString);
        expect((await nameInput.inputValue()).length).toBeGreaterThan(0);

        await dialog.getByRole('textbox', { name: 'Phone' }).fill(phone);
        await selectRole(dialog, page, config.testData.role);

        const loginInviteCheckbox = dialog.getByRole('checkbox', { name: 'Send a login invite after saving' });
        await loginInviteCheckbox.check();
        const emailInput = dialog.getByRole('textbox', { name: 'Email Address' });
        await expect(emailInput).toBeVisible({ timeout: 5000 });
        await emailInput.fill(config.testData.longEmail);

        const saveAndContinueBtn = dialog.getByRole('button', { name: 'Save and Continue', exact: true });
        await expect(saveAndContinueBtn).toBeEnabled({ timeout: 5000 });
        await saveAndContinueBtn.click();
      });

      await test.step('Verify graceful validation error or clean advance to Step 2', async () => {
        const skipPayrollBtn = dialog.getByRole('button', { name: 'Skip payroll', exact: true });
        const errorMsg = dialog.getByText(/Invalid|too long|error|required/i).first();

        await expect
          .poll(
            async () =>
              (await skipPayrollBtn.isVisible().catch(() => false)) ||
              (await errorMsg.isVisible().catch(() => false)),
            { timeout: 15000 }
          )
          .toBeTruthy();

        if (await skipPayrollBtn.isVisible().catch(() => false)) {
          createdLongName = true;
          await skipPayrollBtn.click();
          await expect(dialog).toBeHidden({ timeout: 10000 });
        }
      });
    } finally {
      if (createdLongName) {
        await archiveAndDeleteStaff(page, config.testData.longString.slice(0, 40));
      }
    }
  });

  test('TC-EDGE-STAFF-02: View Role Access Modal & Staff Detail Drawer Tab Navigation', async ({ page }) => {
    await test.step('Verify View Role Access gating, module filters, and empty module search', async () => {
      const dialog = await openAddStaffDialog(page);
      const viewRoleBtn = dialog.getByRole('button', { name: 'View Role Access', exact: true });
      await expect(viewRoleBtn).toBeDisabled();

      await selectRole(dialog, page, config.testData.role);
      await expect(viewRoleBtn).toBeEnabled({ timeout: 5000 });
      await viewRoleBtn.click();

      const roleAccessDialog = page.getByRole('dialog').filter({ hasText: 'Staff role' }).last();
      await expect(roleAccessDialog).toBeVisible({ timeout: 10000 });

      const moduleSearch = roleAccessDialog.getByRole('textbox', { name: 'Search modules' });
      await expect(moduleSearch).toBeVisible({ timeout: 5000 });
      await moduleSearch.fill(config.testData.nonexistentModuleQuery);
      await expect(roleAccessDialog.getByText('No modules match.')).toBeVisible({ timeout: 5000 });

      await roleAccessDialog.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(roleAccessDialog).toBeHidden({ timeout: 5000 });

      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(dialog).toBeHidden({ timeout: 5000 });
    });

    await test.step('Open Staff Detail Drawer and rapidly switch all 5 tabs without errors', async () => {
      const grid = page.getByRole('grid');
      const firstCell = grid.getByRole('gridcell').first();
      await expect(firstCell).toBeVisible({ timeout: 10000 });
      await firstCell.click();

      const drawer = page.getByRole('dialog').last();
      await expect(drawer).toBeVisible({ timeout: 10000 });

      for (const tabName of ['Overview', 'Insights', 'Attendance', 'Leaves', 'Payroll', 'Overview']) {
        const tabRadio = drawer.getByRole('radio', { name: tabName, exact: true });
        await expect(tabRadio).toBeVisible({ timeout: 5000 });
        await tabRadio.click();
        await expect(tabRadio).toBeChecked();
      }

      await drawer.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(drawer).toBeHidden({ timeout: 5000 });
    });
  });

  test('TC-EDGE-STAFF-03: Complex Character & Payload Search', async ({ page }) => {
    const searchInput = page.getByRole('textbox', { name: 'Search staff...' });

    await test.step('Search using emojis and SQL/XSS-like characters', async () => {
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.fill(config.testData.complexSearchStr);
    });

    await test.step('Verify filter chip, empty state "No rows", and clean reset', async () => {
      await expect(page.getByRole('button', { name: 'Clear search' })).toBeVisible({ timeout: 5000 });
      await expect(page.getByRole('button', { name: /^Search: “.*”$/ })).toBeVisible({ timeout: 5000 });
      await expect(page.getByRole('grid').getByText('No rows')).toBeVisible({ timeout: 10000 });

      await page.getByRole('button', { name: 'Clear search' }).click();
      await expect(page.getByRole('grid').getByRole('gridcell').first()).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-EDGE-STAFF-04: Required Name & Login Invite Email Validation', async ({ page }) => {
    const { name, phone } = buildUniqueStaffIdentity('E2E InviteVal');
    const dialog = await openAddStaffDialog(page);

    await test.step('Verify empty Name triggers "Name is required"', async () => {
      await dialog.getByRole('textbox', { name: 'Phone' }).fill(phone);
      await selectRole(dialog, page, config.testData.role);
      await dialog.getByRole('button', { name: 'Save and Continue', exact: true }).click();
      await expect(dialog.getByText('Name is required')).toBeVisible({ timeout: 5000 });
    });

    await test.step('Verify whitespace-only and invalid Login Invite Email block submission', async () => {
      await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
      await dialog.getByRole('checkbox', { name: 'Send a login invite after saving' }).check();

      const emailInput = dialog.getByRole('textbox', { name: 'Email Address' });
      await expect(emailInput).toBeVisible({ timeout: 5000 });
      await emailInput.fill(config.testData.whitespaceString);
      await dialog.getByRole('button', { name: 'Save and Continue', exact: true }).click();
      await expect(dialog.getByText('Enter an email to send the invite.')).toBeVisible({ timeout: 5000 });

      await emailInput.fill(config.testData.invalidEmail);
      await dialog.getByRole('button', { name: 'Save and Continue', exact: true }).click();
      await expect(dialog.getByText('Invalid email address')).toBeVisible({ timeout: 5000 });

      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(dialog).toBeHidden({ timeout: 5000 });
    });
  });

  test('TC-EDGE-STAFF-05: Whitespace-Only & Padded Search Query Handling', async ({ page }) => {
    const searchInput = page.getByRole('textbox', { name: 'Search staff...' });
    await expect(searchInput).toBeVisible({ timeout: 10000 });

    await test.step('Search whitespace-only string and confirm UI does not crash', async () => {
      await searchInput.fill(config.testData.whitespaceString);
      // Whitespace-only query hides Clear search & chip; ensure page remains interactive
      await expect(page.getByRole('grid')).toBeVisible({ timeout: 5000 });
      await searchInput.fill('');
      await expect(page.getByRole('grid').getByRole('gridcell').first()).toBeVisible({ timeout: 10000 });
    });

    await test.step('Search with leading/trailing spaces and verify trimmed filter chip', async () => {
      await searchInput.fill('  Trainer  ');
      await expect(page.getByRole('button', { name: 'Search: “Trainer”' })).toBeVisible({ timeout: 5000 });
      await clearSearchIfPresent(page);
    });
  });

  test('TC-EDGE-STAFF-06: Salary Details Boundary Validation & Disabled Save State', async ({ page }) => {
    const probe = buildUniqueStaffIdentity('E2E SalaryEdge');

    try {
      const dialog = await openAddStaffDialog(page);
      await fillStep1Required(dialog, page, { ...probe, role: config.testData.role });
      await dialog.getByRole('button', { name: 'Save and Continue', exact: true }).click();

      const saveStep2Btn = dialog.getByRole('button', { name: 'Save and Continue', exact: true });
      await expect(dialog.getByRole('button', { name: 'Skip payroll', exact: true })).toBeVisible({ timeout: 15000 });

      await test.step('Verify invalid leave quota disables Save and Continue', async () => {
        const casualLeave = dialog.getByRole('textbox', { name: 'Casual leave' });
        await casualLeave.fill(config.testData.salaryBoundaries.invalidLeaveHigh);
        await casualLeave.blur();
        await expect(dialog.getByText('Whole days, 0 to 365')).toBeVisible({ timeout: 5000 });
        await expect(saveStep2Btn).toBeDisabled();

        await casualLeave.fill(config.testData.salaryBoundaries.validLeave);
        await casualLeave.blur();
        await expect(dialog.getByText('Whole days, 0 to 365')).toBeHidden({ timeout: 5000 });
      });

      await test.step('Verify Basic > 100 and negative PT pay show "Invalid input" and disable submit', async () => {
        const basicInput = dialog.getByRole('spinbutton', { name: 'Basic' });
        await basicInput.fill(config.testData.salaryBoundaries.invalidBasicPercent);
        await basicInput.blur();
        await expect(dialog.getByText('Invalid input').first()).toBeVisible({ timeout: 5000 });
        await expect(saveStep2Btn).toBeDisabled();

        await basicInput.fill(config.testData.salaryBoundaries.validBasicPercent);
        await basicInput.blur();

        const ptPayInput = dialog.getByRole('spinbutton', { name: 'PT pay per session' });
        await ptPayInput.fill(config.testData.salaryBoundaries.invalidPtPay);
        await ptPayInput.blur();
        await expect(dialog.getByText('Invalid input').first()).toBeVisible({ timeout: 5000 });
        await expect(saveStep2Btn).toBeDisabled();

        await ptPayInput.fill('');
        await ptPayInput.blur();
        await expect(saveStep2Btn).toBeEnabled({ timeout: 5000 });
      });

      await test.step('Toggle Pay type between Per day and Monthly salary', async () => {
        await dialog.getByRole('button', { name: 'Per day', exact: true }).click();
        await expect(dialog.getByRole('spinbutton', { name: 'Pay per day worked' })).toBeVisible({ timeout: 5000 });

        await dialog.getByRole('button', { name: 'Monthly salary', exact: true }).click();
        await expect(dialog.getByRole('spinbutton', { name: 'Monthly CTC' })).toBeVisible({ timeout: 5000 });
      });
    } finally {
      await archiveAndDeleteStaff(page, probe.name);
    }
  });

  test('TC-EDGE-STAFF-07: Steps 3 & 4 (Personal & Payment) Validation and Full Onboarding', async ({ page }) => {
    const probe = buildUniqueStaffIdentity('E2E FullEdge');

    try {
      const dialog = await openAddStaffDialog(page);
      await fillStep1Required(dialog, page, { ...probe, role: config.testData.role });
      await dialog.getByRole('button', { name: 'Save and Continue', exact: true }).click();

      // Step 2 -> Step 3 (Monthly CTC or Annual CTC is required to save Salary Details)
      await expect(dialog.getByRole('button', { name: 'Skip payroll', exact: true })).toBeVisible({ timeout: 15000 });
      const monthlyCtcInput = dialog.getByRole('spinbutton', { name: 'Monthly CTC' });
      await expect(monthlyCtcInput).toBeVisible({ timeout: 5000 });
      await monthlyCtcInput.fill(config.testData.salaryBoundaries.validMonthlyCtc);
      await monthlyCtcInput.blur();

      const saveStep2Btn = dialog.getByRole('button', { name: 'Save and Continue', exact: true });
      await expect(saveStep2Btn).toBeEnabled({ timeout: 5000 });
      await saveStep2Btn.click();

      await test.step('Verify Step 3 (Personal Details) PAN, Personal email, and PIN validations', async () => {
        const panInput = dialog.getByRole('textbox', { name: 'PAN' });
        await expect(panInput).toBeVisible({ timeout: 10000 });

        await panInput.fill(config.testData.personalInvalid.pan);
        await dialog.getByRole('textbox', { name: 'Personal email' }).fill(config.testData.personalInvalid.email);
        await dialog.getByRole('textbox', { name: 'PIN code' }).fill(config.testData.personalInvalid.pin);

        const saveStep3Btn = dialog.getByRole('button', { name: 'Save and Continue', exact: true });
        await expect(saveStep3Btn).toBeEnabled();
        await saveStep3Btn.click();

        await expect(dialog.getByText('Enter a valid PAN, e.g. ABCDE1234F')).toBeVisible({ timeout: 5000 });
        await expect(dialog.getByText('Enter a valid email')).toBeVisible({ timeout: 5000 });
        await expect(dialog.getByText('Enter a 6-digit PIN code')).toBeVisible({ timeout: 5000 });

        await panInput.fill('');
        await dialog.getByRole('textbox', { name: 'Personal email' }).fill('');
        await dialog.getByRole('textbox', { name: 'PIN code' }).fill('');
        await saveStep3Btn.click();
      });

      await test.step('Verify Step 4 (Payment Information) UPI, Account number, IFSC validations and Cash finish', async () => {
        const paymentGroup = dialog.getByRole('radiogroup', { name: 'Payment method' });
        await expect(paymentGroup).toBeVisible({ timeout: 10000 });

        const finishBtn = dialog.getByRole('button', { name: 'Save and Finish', exact: true });

        await paymentGroup.getByRole('radio', { name: /^UPI/ }).click();
        await dialog.getByRole('textbox', { name: 'UPI ID' }).fill(config.testData.paymentInvalid.upi);
        await finishBtn.click();
        await expect(dialog.getByText('Enter a UPI ID like name@bank')).toBeVisible({ timeout: 5000 });

        await paymentGroup.getByRole('radio', { name: /^Bank transfer/ }).click();
        await dialog.getByRole('textbox', { name: 'Account number' }).fill(config.testData.paymentInvalid.accountNumber);
        await dialog.getByRole('textbox', { name: 'IFSC' }).fill(config.testData.paymentInvalid.ifsc);
        await finishBtn.click();
        await expect(dialog.getByText('Enter 6 to 20 digits')).toBeVisible({ timeout: 5000 });
        await expect(dialog.getByText('Enter a valid IFSC, e.g. HDFC0001234')).toBeVisible({ timeout: 5000 });

        await paymentGroup.getByRole('radio', { name: /^Cash/ }).click();
        await finishBtn.click();
        await expect(dialog).toBeHidden({ timeout: 15000 });
      });
    } finally {
      await archiveAndDeleteStaff(page, probe.name);
    }
  });

  test('TC-EDGE-STAFF-08: Archive, Restore, and Permanent Delete Lifecycle', async ({ page }) => {
    const probe = buildUniqueStaffIdentity('E2E ArchiveEdge');

    try {
      const dialog = await openAddStaffDialog(page);
      await fillStep1Required(dialog, page, { ...probe, role: config.testData.role });
      await dialog.getByRole('button', { name: 'Save and Continue', exact: true }).click();

      const skipPayrollBtn = dialog.getByRole('button', { name: 'Skip payroll', exact: true });
      await expect(skipPayrollBtn).toBeVisible({ timeout: 15000 });
      await skipPayrollBtn.click();
      await expect(dialog).toBeHidden({ timeout: 15000 });

      const statusGroup = page.getByRole('radiogroup', { name: 'Staff status' });
      const searchInput = page.getByRole('textbox', { name: 'Search staff...' });
      const grid = page.getByRole('grid');

      await test.step('Archive the probe staff and verify it moves to Archived without Edit action', async () => {
        await searchInput.fill(probe.name);
        const row = grid.getByRole('row').filter({ hasText: probe.name }).first();
        await expect(row).toBeVisible({ timeout: 10000 });

        await row.getByRole('menuitem', { name: 'more' }).click();
        await page.getByRole('menu', { name: 'more' }).getByRole('menuitem', { name: 'Archive' }).click();

        const archiveDialog = page.getByRole('dialog', { name: 'Archive staff' });
        await expect(archiveDialog).toBeVisible({ timeout: 5000 });
        await archiveDialog.getByRole('button', { name: 'Archive', exact: true }).click();
        await expect(archiveDialog).toBeHidden({ timeout: 10000 });

        await statusGroup.getByRole('radio', { name: /^Archived/ }).click();
        const archivedRow = grid.getByRole('row').filter({ hasText: probe.name }).first();
        await expect(archivedRow).toBeVisible({ timeout: 10000 });
        await expect(archivedRow.getByRole('menuitem', { name: 'Edit' })).toHaveCount(0);
      });

      await test.step('Restore the archived staff back to Active', async () => {
        const archivedRow = grid.getByRole('row').filter({ hasText: probe.name }).first();
        await archivedRow.getByRole('menuitem', { name: 'more' }).click();
        await page.getByRole('menu', { name: 'more' }).getByRole('menuitem', { name: 'Restore' }).click();

        await statusGroup.getByRole('radio', { name: /^Active/ }).click();
        await expect(grid.getByRole('row').filter({ hasText: probe.name }).first()).toBeVisible({ timeout: 10000 });
      });
    } finally {
      await archiveAndDeleteStaff(page, probe.name);
    }
  });

});
