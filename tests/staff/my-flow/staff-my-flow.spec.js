const { test, expect } = require('@playwright/test');
const config = require('./staff-config.js');

test.describe('Inactive Trainer Assignment E2E Flow', () => {

  test('Trainer Status Flow E2E', async ({ page }) => {
    // High timeout to account for live network latency
    test.setTimeout(120000);

    // 1. Sign In
    console.log('Step 1: Logging in...');
    await page.goto(config.urls.signin);

    const emailInput = page.locator('[placeholder*="name@example.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(config.credentials.email);

    const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
    await passwordInput.fill(config.credentials.password);

    const keepSignedIn = page.locator('input[type="checkbox"], label:has-text("Keep me signed in")');
    if (await keepSignedIn.count() > 0) {
      await keepSignedIn.first().check({ force: true }).catch(() => { });
    }

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.click();

    await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
    });
    console.log('Logged in successfully!');

    // 2. Create a new Trainer
    console.log('Step 2: Navigating to Staff page...');
    await page.goto(config.urls.staff);
    await page.waitForTimeout(4000);

    console.log('Clicking Add Staff...');
    const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
    await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
    await addStaffBtn.click();
    await page.waitForTimeout(2000);

    console.log('Filling Trainer details...');
    const staffNameInput = page.locator('input[name="name"], input[placeholder*="Name"], [placeholder*="Staff Name"]').first();
    await expect(staffNameInput).toBeVisible({ timeout: 10000 });
    await staffNameInput.fill(config.staff.name);
    await page.locator('input[name="phone"], input[placeholder*="Phone"]').fill(config.staff.phone);

    const emailInputSelector = page.locator('input[name="email"], input[placeholder*="Email"]').first();
    if (await emailInputSelector.isVisible()) {
      await emailInputSelector.fill(config.staff.email);
    }

    // Select Role -> Trainer
    await page.getByRole('combobox', { name: 'Role' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.staff.role}$`, 'i') }).first().click();

    console.log('Saving Trainer...');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForTimeout(4000);

    // Verify trainer in listing
    const trainerInList = page.getByText(config.staff.name).first();
    await expect(trainerInList).toBeVisible({ timeout: 15000 });
    console.log(`Trainer created successfully: ${config.staff.name}`);

    // 3. Set Trainer status to Not Active
    console.log('Step 3: Editing Trainer to set status to Inactive...');
    const staffRow = page.locator('tr, div[role="row"]', { hasText: config.staff.name }).first();
    const editBtn = staffRow.locator('button[aria-label*="edit" i], button:has-text("Edit"), svg[data-testid="EditIcon"]').first();
    if (await editBtn.count() > 0) {
      await editBtn.click();
    } else {
      await trainerInList.click();
    }
    await page.waitForTimeout(3000);

    // Toggle status switch to false/inactive using standard Playwright getByRole locator
    const activeSwitch = page.getByRole('switch', { name: 'Active' });
    await expect(activeSwitch).toBeVisible({ timeout: 10000 });
    const isChecked = await activeSwitch.isChecked();
    if (isChecked) {
      await activeSwitch.click();
    }

    console.log('Saving updated Trainer status...');
    await page.getByRole('button', { name: 'Save', exact: true }).or(page.getByRole('button', { name: 'Update', exact: true })).first().click();
    await page.waitForTimeout(4000);
    console.log('Trainer updated to Inactive/Not Active status.');

    // 4. Create Service Plan & assign inactive trainer
    console.log('Step 4: Navigating to Service Plans page...');
    await page.goto(config.urls.servicePlans);
    await page.waitForTimeout(3000);
    await page.reload();
    await page.waitForTimeout(5000);

    console.log('Adding Service Plan...');
    const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    await page.waitForTimeout(3000);

    console.log('Filling Service Plan details...');
    const serviceNameInput = page.getByRole('textbox', { name: 'Service name' });
    await expect(serviceNameInput).toBeVisible({ timeout: 10000 });
    await serviceNameInput.fill(config.servicePlan.name);

    await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(config.servicePlan.durationDays);
    await page.getByRole('spinbutton', { name: 'Price' }).fill(config.servicePlan.price);

    await page.getByRole('combobox', { name: 'Membership required to purchase' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.servicePlan.membershipRequired}$`, 'i') }).first().click();

    await page.getByRole('combobox', { name: 'Gym access while active' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.servicePlan.gymAccess}$`, 'i') }).first().click();

    // Assign Inactive Trainer as Default Trainer
    console.log(`Selecting inactive trainer: ${config.staff.name}`);
    const trainerCombobox = page.getByRole('combobox', { name: 'Default trainer (optional)' });
    await trainerCombobox.click();
    await page.waitForTimeout(1000);
    await page.keyboard.type(config.staff.name);
    await page.waitForTimeout(1500);
    await page.locator('role=option').filter({ hasText: new RegExp(config.staff.name, 'i') }).first().click();

    console.log('Saving and publishing Service Plan...');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForTimeout(4000);

    // 5. Navigate to storefront/member page and verify plan remains available for purchase
    console.log('Step 5: Navigating to members directory to perform storefront verification...');
    await page.goto(config.urls.members);
    await page.waitForTimeout(4000);

    // Search and select existing member
    console.log(`Searching for existing member: ${config.member.name}`);
    const searchBox = page.getByPlaceholder('Search member...');
    await searchBox.fill(config.member.name);
    await page.waitForTimeout(3000);

    const memberRow = page.locator('tr, div[role="row"]', { hasText: config.member.name }).first();
    console.log('Opening POS by clicking Sell action on member row...');
    await memberRow.getByRole('menuitem', { name: 'Sell' }).click();
    await page.waitForTimeout(5000);

    console.log('Switching to Services tab in POS...');
    const servicesTab = page.getByRole('tab', { name: 'Services', exact: true });
    await expect(servicesTab).toBeVisible({ timeout: 10000 });
    await servicesTab.click();
    await page.waitForTimeout(2000);

    // Verify service plan is visible for purchase
    console.log('Checking service plan visibility on POS storefront...');
    const planItem = page.locator('button').filter({ hasText: config.servicePlan.name }).first();
    await expect(planItem).toBeVisible({ timeout: 15000 });

    console.log(`FLOW CONFIRMED: Service Plan "${config.servicePlan.name}" remains available for purchase on the POS storefront despite having inactive trainer "${config.staff.name}" assigned.`);

  });

});
