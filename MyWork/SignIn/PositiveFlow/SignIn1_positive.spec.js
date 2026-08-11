const { test, expect } = require('@playwright/test');
const config = require('./SignIn1_config.js');
const SignIn1_config = require('./SignIn1_config.js');

test.describe('Sign positive End to End flow', () => {

  test('Verify full user journey: sign in, create department, staff, service plan, member, and POS checkout', async ({ page }) => {
    // Set higher timeout for live site network lags
    test.setTimeout(120000);

    // 1. Sign In
    console.log('Step 1: Signing in...');
    await page.goto(config.urls.signin);

    // Robust selectors for email/password inputs
    const emailInput = page.locator('[placeholder*="info@fitzo.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill(config.credentials.email);

    const passwordInput = page.locator('[placeholder*="password"], [placeholder*="*"]');
    await passwordInput.fill(config.credentials.password);

    // Click keep signed in if exists
    const keepSignedIn = page.locator('input[type="checkbox"], label:has-text("Keep me signed in")');
    if (await keepSignedIn.count() > 0) {
      await keepSignedIn.first().check({ force: true }).catch(() => { });
    }

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.click();

    // Wait for redirect to ensure login succeeded
    await page.waitForURL('**/members', { timeout: 20000 }).catch(async () => {
      // If we don't land directly on /members, wait for URL not to be signin
      await page.waitForFunction(() => !window.location.href.includes('signin'), { timeout: 10000 });
    });
    console.log('Successfully signed in!');

    // 2. Create Department
    console.log('Step 2: Creating a department...');
    await page.goto(config.urls.departments);
    await page.waitForTimeout(4000); // let list load

    // Look for Add Department button using getByRole
    const addDeptBtn = page.getByRole('button', { name: 'Add Department', exact: true });
    await expect(addDeptBtn).toBeVisible({ timeout: 10000 });
    await addDeptBtn.click();
    console.log('Clicked Add Department button. Waiting for dialog...');
    await page.waitForTimeout(3000);

    // Take screenshot to see if dialog is open
    await page.screenshot({ path: 'C:/Users/somli/.gemini/antigravity-ide/brain/e768119d-694b-49e4-ac18-2840b71464dc/dept_dialog.png' });
    console.log('Saved screenshot of department page/dialog');

    // Fill department name
    const deptNameInput = page.locator('input[name="name"], input[placeholder*="Name"], [placeholder*="Department Name"]').first();
    await expect(deptNameInput).toBeVisible({ timeout: 10000 });
    await deptNameInput.fill(config.department.name);

    // Click Save/Create
    await page.locator('button:has-text("Save"), button:has-text("Create")').first().click();
    await page.waitForTimeout(3000);
    console.log(`Department created: ${config.department.name}`);

    // 3. Create Staff
    console.log('Step 3: Adding new staff...');
    await page.goto(config.urls.staff);
    await page.waitForTimeout(4000);

    // Look for Add Staff button
    const addStaffBtn = page.getByRole('button', { name: 'Add Staff', exact: true });
    await expect(addStaffBtn).toBeVisible({ timeout: 10000 });
    await addStaffBtn.click();
    console.log('Clicked Add Staff button. Waiting for dialog...');
    await page.waitForTimeout(3000);

    // Take screenshot to see if staff dialog is open
    await page.screenshot({ path: 'C:/Users/somli/.gemini/antigravity-ide/brain/e768119d-694b-49e4-ac18-2840b71464dc/staff_dialog.png' });

    // Fill staff details
    const staffNameInput = page.locator('input[name="name"], input[placeholder*="Name"], [placeholder*="Staff Name"]').first();
    await expect(staffNameInput).toBeVisible({ timeout: 10000 });
    await staffNameInput.fill(config.staff.name);
    await page.locator('input[name="phone"], input[placeholder*="Phone"]').fill(config.staff.phone);

    // Do not toggle Send Login Invite switch to prevent pending status, which might hide them from trainer list.
    const emailInputSelector = page.locator('input[name="email"], input[placeholder*="Email"]').first();
    if (await emailInputSelector.isVisible()) {
      await emailInputSelector.fill(config.staff.email);
    }

    // Role selection: "trainer" (Static)
    await page.getByRole('combobox', { name: 'Role' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.staff.role}$`, 'i') }).first().click();

    // Select the newly created department if available
    const deptCombobox = page.getByRole('combobox', { name: 'Departments' });
    if (await deptCombobox.count() > 0) {
      await deptCombobox.click();
      await page.waitForTimeout(1000);
      await page.locator('role=option').filter({ hasText: new RegExp(config.department.name, 'i') }).first().click();
      // Click dialog title to close the combobox popover safely without closing the entire modal
      await page.getByRole('heading', { name: 'Create Staff' }).click().catch(() => { });
    }

    // Click Save/Create staff
    const saveBtn = page.getByRole('button', { name: 'Save', exact: true });
    await saveBtn.click();
    console.log('Clicked Save on staff dialog. Waiting for dialog to close/validate...');
    await page.waitForTimeout(3000);

    // Take screenshot to check if dialog closed or if there are validation errors
    await page.screenshot({ path: 'C:/Users/somli/.gemini/antigravity-ide/brain/e768119d-694b-49e4-ac18-2840b71464dc/staff_post_save.png' });

    // Assert staff is present in the grid list
    const staffInList = page.getByText(config.staff.name);
    await expect(staffInList).toBeVisible({ timeout: 15000 });
    console.log(`Staff created and verified in list: ${config.staff.name}`);

    // 4. Create Service Plan (Session Plan)
    console.log('Step 4: Creating a service plan...');
    await page.goto(config.urls.servicePlans);
    await page.waitForTimeout(3000);
    // Reload the page to ensure the newly created staff/trainer member is fetched in the dropdown options
    await page.reload();
    await page.waitForTimeout(5000);

    // Add Session Plan
    const addPlanBtn = page.locator('button:has-text("Add Service"), button:has-text("Add Plan"), button:has-text("Create Plan")').first();
    await expect(addPlanBtn).toBeVisible({ timeout: 10000 });
    await addPlanBtn.click();
    console.log('Clicked Add Plan/Service button. Waiting for dialog...');
    await page.waitForTimeout(3000);

    // Take screenshot to see if plan dialog is open
    await page.screenshot({ path: 'C:/Users/somli/.gemini/antigravity-ide/brain/e768119d-694b-49e4-ac18-2840b71464dc/plan_dialog.png' });

    // Fill plan details using precise getByRole locators
    const serviceNameInput = page.getByRole('textbox', { name: 'Service name' });
    await expect(serviceNameInput).toBeVisible({ timeout: 10000 });
    await serviceNameInput.fill(config.servicePlan.name);

    await page.getByRole('spinbutton', { name: 'Validity (days)' }).fill(config.servicePlan.durationDays);
    await page.getByRole('spinbutton', { name: 'Price' }).fill(config.servicePlan.price);

    // "Membership required to purchase" select box -> "Not Required"
    await page.getByRole('combobox', { name: 'Membership required to purchase' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.servicePlan.membershipRequired}$`, 'i') }).first().click();

    // "Gym access while active" select box -> "Grant access during service"
    await page.getByRole('combobox', { name: 'Gym access while active' }).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.servicePlan.gymAccess}$`, 'i') }).first().click();

    // "Default Trainer" select box -> Select current trainer (config.staff.name)
    const trainerCombobox = page.getByRole('combobox', { name: 'Default trainer (optional)' });
    await trainerCombobox.click();
    await page.waitForTimeout(1000);
    // Type trainer name to filter options using keyboard typing
    await page.keyboard.type(config.staff.name);
    await page.waitForTimeout(1500);
    await page.locator('role=option').filter({ hasText: new RegExp(config.staff.name, 'i') }).first().click();

    // Click Save
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForTimeout(4000);
    console.log(`Service plan created: ${config.servicePlan.name}`);

    // 5. Create Member
    console.log('Step 5: Adding new member...');
    await page.goto(config.urls.members);
    await page.waitForTimeout(4000);

    const addMemberBtn = page.getByRole('button', { name: 'Add Member', exact: true });
    await addMemberBtn.click();
    await page.waitForTimeout(2000);

    await page.getByLabel(/name/i).fill(config.member.name);
    await page.getByLabel(/phone/i).fill(config.member.phone);
    await page.getByLabel(/date of birth/i).fill(config.member.dob);

    // Select Gender
    await page.getByLabel(/gender/i).click();
    await page.waitForTimeout(1000);
    await page.locator('role=option').filter({ hasText: new RegExp(`^${config.member.gender}$`, 'i') }).click();

    await page.getByLabel(/email/i).fill(config.member.email);
    await page.getByLabel(/address/i).fill(config.member.address);
    await page.getByLabel(/city/i).fill(config.member.city);

    // Click Create Member
    const createBtn = page.getByRole('button', { name: 'Create Member', exact: true });
    await createBtn.click();
    await page.waitForTimeout(4000);
    console.log(`Member created: ${config.member.name}`);

    // 6. POS Checkout
    console.log('Step 6: Completing POS checkout for member...');
    const openPosButton = page.getByRole('button', { name: 'Open POS', exact: true });
    await expect(openPosButton).toBeVisible({ timeout: 15000 });
    await openPosButton.click();
    await page.waitForTimeout(5000);

    // Click "Services" tab in POS drawer since it's a Service Plan
    const servicesTab = page.getByRole('tab', { name: 'Services', exact: true });
    await expect(servicesTab).toBeVisible({ timeout: 10000 });
    await servicesTab.click();
    await page.waitForTimeout(2000);

    // Select created service plan in sale drawer
    const planItem = page.locator('button').filter({ hasText: config.servicePlan.name }).first();
    await expect(planItem).toBeVisible({ timeout: 15000 });
    await planItem.click();
    await page.waitForTimeout(2000);

    // Add service/subscription to cart
    const addToCartBtn = page.locator('button:has-text("Add Service to Cart"), button:has-text("Add Subscription to Cart"), button:has-text("Add to Cart")').first();
    await expect(addToCartBtn).toBeVisible({ timeout: 10000 });
    await addToCartBtn.click();
    await page.waitForTimeout(2000);

    // Complete sale
    const completeSaleBtn = page.getByRole('button', { name: /Complete Sale/i });
    await expect(completeSaleBtn).toBeVisible();
    await completeSaleBtn.click();

    // Verify invoice generation and successful checkout
    console.log('Waiting for payment invoice receipt...');
    const doneBtn = page.getByRole('button', { name: 'Done', exact: true });
    await expect(doneBtn).toBeVisible({ timeout: 30000 });

    console.log('POS checkout successful. Invoice generated!');
    await doneBtn.click();
    await page.waitForTimeout(2000);
  });

});
