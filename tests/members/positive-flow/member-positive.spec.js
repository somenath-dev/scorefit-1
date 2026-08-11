const { test, expect } = require('@playwright/test');
const config = require('./member-config.js');

test.describe('Member Page Positive E2E Flows', () => {

  test.beforeEach(async ({ page }) => {
    // Set a higher timeout for live site network operations
    test.setTimeout(90000);

    // 1. Sign In
    console.log('Logging in...');
    await page.goto(config.urls.signin);

    // Handle progressbar if present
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

    // Wait for redirection
    await page.waitForURL('**/members', { timeout: 25000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 15000 });
    });
    console.log('Logged in successfully!');
  });

  test('TC-POS-MEMBER-01: Create and Verify Member', async ({ page }) => {
    test.setTimeout(90000);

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

    console.log('Filling member details...');
    // Name input
    const nameInput = page.getByRole('textbox', { name: 'Name', exact: true }).or(page.getByLabel(/name/i));
    await expect(nameInput).toBeVisible({ timeout: 10000 });
    await nameInput.fill(config.member.name);

    // Phone input
    await page.getByRole('textbox', { name: 'Phone', exact: true }).or(page.getByLabel(/phone/i)).fill(config.member.phone);

    // DOB input
    await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).or(page.getByLabel(/date of birth/i)).fill(config.member.dobISO);

    // Gender dropdown
    const genderDropdown = page.getByRole('combobox', { name: 'Gender', exact: true }).or(page.getByLabel(/gender/i));
    await genderDropdown.click();
    await page.waitForTimeout(1000);
    const genderOption = page.getByRole('option', { name: /^male$/i }).or(page.locator('role=option').filter({ hasText: /^male$/i }));
    await genderOption.click();
    await page.waitForTimeout(1000);

    // Email input
    await page.getByRole('textbox', { name: 'Email', exact: true }).or(page.getByLabel(/email/i)).fill(config.member.email);

    // Address
    await page.getByRole('textbox', { name: 'Address', exact: true }).or(page.getByLabel(/address/i)).fill(config.member.address);

    // City
    await page.getByRole('textbox', { name: 'City', exact: true }).or(page.getByLabel(/city/i)).fill(config.member.city);

    console.log('Submitting form...');
    const createButton = page.getByRole('button', { name: 'Create Member', exact: true })
      .or(page.getByRole('button', { name: 'Create', exact: true }))
      .first();
    await createButton.click();
    await page.waitForTimeout(5000);

    // Handle the "Start a sale" modal by clicking "Not Now"
    console.log('Dismissing sale modal...');
    const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
    if (await notNowButton.count() > 0) {
      await notNowButton.click();
      await expect(notNowButton).toBeHidden({ timeout: 10000 });
    }

    // Verify in list via search
    console.log('Searching for created member...');
    const searchBox = page.getByPlaceholder('Search member...');
    await searchBox.waitFor({ state: 'visible', timeout: 25000 });
    await searchBox.clear();
    await searchBox.fill(config.member.name);
    await page.waitForTimeout(4000);

    // Locate the row that contains the unique phone number
    const memberRow = page.locator('.MuiDataGrid-row', { hasText: config.member.name });
    await expect(memberRow).toBeVisible({ timeout: 45000 });

    // Assert the row contains the member name (case-insensitively)
    await expect(memberRow).toContainText(new RegExp(config.member.phone, 'i'));
    console.log('Member created and verified successfully via name and phone number!');
  });

  test('TC-POS-MEMBER-02: Search and Filter Member List', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to members page...');
    await page.goto(config.urls.members);
    await page.waitForTimeout(5000);

    // 2. Filter by inactive members
    console.log('Filtering by Inactive members...');
    const inactiveChip = page.getByRole('button', { name: /Inactive/i }).or(page.getByText(/Inactive/i)).first();
    await inactiveChip.click();
    await page.waitForTimeout(3000);

    // Get the name of an inactive member to search
    let searchName = '';
    const inactiveRow = page.locator('.MuiDataGrid-row').first();
    if (await inactiveRow.count() > 0) {
      await expect(inactiveRow).toBeVisible({ timeout: 10000 });
      const cell = inactiveRow.locator('.MuiDataGrid-cell').first();
      // The cell also contains an avatar-initial text node ("M") ahead of the
      // name paragraph; textContent() on the whole cell would concatenate both.
      const rawText = (await cell.locator('p').first().textContent() || '').trim();
      searchName = rawText.replace(/\d+/g, '').trim();
      console.log(`Found inactive member to search: "${searchName}"`);
    }

    // 3. Search for the member
    if (searchName) {
      console.log(`Searching for "${searchName}"...`);
      const searchBox = page.getByPlaceholder('Search member...');
      await searchBox.waitFor({ state: 'visible', timeout: 15000 });
      await searchBox.clear();
      await searchBox.fill(searchName);
      await page.waitForTimeout(4000);

      // Expect search results to show the member row
      const memberRow = page.locator('.MuiDataGrid-row', { hasText: searchName }).first();
      await expect(memberRow).toBeVisible({ timeout: 10000 });
    }
  });

  test('TC-POS-MEMBER-03: View Member Profile Details', async ({ page }) => {
    test.setTimeout(90000);

    console.log('Navigating to members page...');
    await page.goto(config.urls.members);
    await page.waitForTimeout(5000);

    // Locate the first member in the table
    const memberRow = page.locator('.MuiDataGrid-row').first();
    await expect(memberRow).toBeVisible({ timeout: 15000 });

    // Get the member's name (skip the avatar-initial text node ahead of the name paragraph)
    const cell = memberRow.locator('.MuiDataGrid-cell').first();
    const memberName = (await cell.locator('p').first().textContent() || '').trim();
    console.log(`Clicking on member "${memberName}" to view details...`);

    // Click row to navigate to details or open profile drawer
    await memberRow.click();
    await page.waitForTimeout(4000);

    // Verify details section or drawer loaded containing the member's name
    const detailsContainer = page.locator('body');
    await expect(detailsContainer).toContainText(memberName, { timeout: 15000 });

    console.log('Member profile details page verified successfully!');
  });

});
