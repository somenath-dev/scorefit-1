const { test, expect } = require('@playwright/test');
const config = require('./member-negative-config.js');

test.describe('Member Page Negative E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);

    // 1. Sign In
    console.log('Logging in...');
    await page.goto(config.urls.signin);

    try {
      await page.getByRole('progressbar').waitFor({ state: 'hidden', timeout: 5000 });
    } catch (e) {
      // Ignore if not present
    }

    const emailInput = page.locator('input[type="email"], [placeholder*="info@fitzo.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(config.credentials.email);

    const passwordInput = page.locator('input[type="password"], [placeholder*="password"], [placeholder*="*"]');
    await passwordInput.fill(config.credentials.password);

    const keepSignedIn = page.locator('input[type="checkbox"], label:has-text("Keep me signed in")');
    if (await keepSignedIn.count() > 0) {
      await keepSignedIn.first().check({ force: true }).catch(() => { });
    }

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.click();

    await page.waitForURL('**/members', { timeout: 25000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 15000 });
    });
    console.log('Logged in successfully!');
  });

  const openAddMemberModal = async (page) => {
    console.log('Navigating to members page...');
    await page.goto(config.urls.members);
    await page.waitForTimeout(4000);

    console.log('Clicking Add Member...');
    const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true })
      .or(page.locator("//button[@aria-label='Add Member']//*[name()='svg']"))
      .or(page.locator("button[aria-label='Add Member']"))
      .first();
    await expect(addMemberButton).toBeVisible({ timeout: 15000 });
    await addMemberButton.click();
    await page.waitForTimeout(3000);
  };

  const getCreateButton = (page) => {
    return page.getByRole('button', { name: 'Create Member', exact: true })
      .or(page.getByRole('button', { name: 'Create', exact: true }))
      .first();
  };

  test('TC-NEG-MEM-01: Create Member with Missing Name', async ({ page }) => {
    test.setTimeout(90000);
    await openAddMemberModal(page);

    console.log('Leaving name empty and filling phone...');
    // Fill phone only
    await page.getByRole('textbox', { name: 'Phone', exact: true }).or(page.getByLabel(/phone/i)).fill(config.member.validPhone);

    const createButton = getCreateButton(page);
    await createButton.click();
    await page.waitForTimeout(2000);

    // Verify Name validation error
    const errorMsg = page.locator('text=/name is required/i')
      .or(page.locator('.MuiFormHelperText-root.Mui-error'))
      .first();
    await expect(errorMsg).toBeVisible({ timeout: 5000 });
  });

  test('TC-NEG-MEM-02: Create Member with 9-Digit Phone Number', async ({ page }) => {
    test.setTimeout(90000);
    await openAddMemberModal(page);

    console.log('Filling name and 9-digit phone...');
    await page.getByRole('textbox', { name: 'Name', exact: true }).or(page.getByLabel(/name/i)).fill(config.member.validName);
    await page.getByRole('textbox', { name: 'Phone', exact: true }).or(page.getByLabel(/phone/i)).fill(config.member.shortPhone);

    const createButton = getCreateButton(page);
    await createButton.click();
    await page.waitForTimeout(2000);

    // Verify Phone validation error (e.g. exactly 10 digits / invalid / min 10)
    const errorMsg = page.locator('text=/10 digits|invalid|characters/i')
      .or(page.locator('.MuiFormHelperText-root.Mui-error'))
      .first();
    await expect(errorMsg).toBeVisible({ timeout: 5000 });
  });

  test('TC-NEG-MEM-03: Create Member with 11-Digit Phone Number', async ({ page }) => {
    test.setTimeout(90000);
    await openAddMemberModal(page);

    console.log('Filling name and 11-digit phone...');
    await page.getByRole('textbox', { name: 'Name', exact: true }).or(page.getByLabel(/name/i)).fill(config.member.validName);
    await page.getByRole('textbox', { name: 'Phone', exact: true }).or(page.getByLabel(/phone/i)).fill(config.member.longPhone);

    const createButton = getCreateButton(page);
    await createButton.click();
    await page.waitForTimeout(2000);

    // Verify Phone validation error
    const errorMsg = page.locator('text=/10 digits|invalid|characters/i')
      .or(page.locator('.MuiFormHelperText-root.Mui-error'))
      .first();
    await expect(errorMsg).toBeVisible({ timeout: 5000 });
  });

  test('TC-NEG-MEM-04: Invalid Email Format Validation', async ({ page }) => {
    test.setTimeout(90000);
    await openAddMemberModal(page);

    console.log('Filling valid name, valid phone and invalid email format...');
    await page.getByRole('textbox', { name: 'Name', exact: true }).or(page.getByLabel(/name/i)).fill(config.member.validName);
    await page.getByRole('textbox', { name: 'Phone', exact: true }).or(page.getByLabel(/phone/i)).fill(config.member.validPhone);
    await page.getByRole('textbox', { name: 'Email', exact: true }).or(page.getByLabel(/email/i)).fill(config.member.invalidEmail);

    const createButton = getCreateButton(page);
    await createButton.click();
    await page.waitForTimeout(2000);

    // Verify email validity / validation error helper text
    const errorMsg = page.locator('text=/email/i')
      .or(page.locator('.MuiFormHelperText-root.Mui-error'))
      .first();
    await expect(errorMsg).toBeVisible({ timeout: 5000 });
  });

});
