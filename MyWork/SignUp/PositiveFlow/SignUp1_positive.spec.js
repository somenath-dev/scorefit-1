const { test, expect } = require('@playwright/test');
const SignUp1config = require('./SingUp1_config.js');
const config = SignUp1config;

test.describe('ScoreFit Live End-to-End Automation Flow', () => {

  test('Verify full user journey from signup to POS checkout on live site', async ({ page }) => {
    // Set higher timeout for live site network lags
    test.setTimeout(90000);

    // 1. Signup
    console.log('Step 1: Sign up new user profile...');
    await page.goto(`${config.baseUrl}/signup`);
    await page.locator("//input[@name='email']").fill(SignUp1config.signup.email);
    await page.locator("//input[@name='password']").fill(SignUp1config.signup.password);
    await page.locator("//input[@name='confirmPassword']").fill(SignUp1config.signup.password);
    await page.locator("//input[@type='checkbox']").click();
    await page.locator("//button[@type='submit']").click();

    // Wait for signup process and redirect
    await page.waitForTimeout(4000);

    // 2. Get Free Plan
    console.log('Step 2: Claiming the free plan tier...');
    await page.goto(`${SignUp1config.baseUrl}/pricing`);
    const getStartedFree = page.getByRole('link', { name: 'Get started for free', exact: true });
    await expect(getStartedFree).toBeVisible();
    await getStartedFree.click();

    // Wait for redirect to /create-business
    await page.waitForURL('**/create-business', { timeout: 15000 });
    await page.waitForTimeout(6000); // let page load fully

    // 3. Create Business
    console.log('Step 3: Setup gym business profile...');
    await page.locator("input[name='name']").fill(SignUp1config.business.name);
    await page.locator("input[name='id']").fill(SignUp1config.business.id);
    await page.locator("input[name='contactPerson']").fill(SignUp1config.business.contactPerson);
    await page.locator("input[placeholder='Phone number']").fill(SignUp1config.business.phone);
    await page.locator("textarea[name='address']").fill(SignUp1config.business.address);
    await page.getByRole('button', { name: 'Create Business', exact: true }).click();

    // Wait for redirect to Home / Dashboard
    await page.waitForURL(`${SignUp1config.baseUrl}/`, { timeout: 20000 });
    console.log('Dashboard successfully reached.');

    // 4. Create Membership Plan
    console.log('Step 4: Create new Membership Plan...');
    await page.goto(`${SignUp1config.baseUrl}/plans`);
    await page.waitForTimeout(3000);
    await page.getByRole('button', { name: 'Add Plan', exact: true }).click();
    await page.waitForTimeout(2000);

    await page.locator("input[name='name']").fill(SignUp1config.plan.name);
    await page.locator("input[name='duration']").fill(SignUp1config.plan.durationDays);
    await page.locator("input[name='price']").fill(SignUp1config.plan.price);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForTimeout(4000); // wait for plan creation

    // 5. Create Member
    console.log('Step 5: Create a member profile...');
    await page.goto(`${SignUp1config.baseUrl}/members`);
    await page.waitForTimeout(3000);
    await page.getByRole('button', { name: 'Add Member', exact: true }).click();
    await page.waitForTimeout(2000);

    await page.getByRole('textbox', { name: 'Name', exact: true }).fill(SignUp1config.member.name);
    await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(SignUp1config.member.phone);
    await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill(SignUp1config.member.dob);
    await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
    await page.getByRole('option', { name: new RegExp(`^${SignUp1config.member.gender}$`, 'i') }).click();
    await page.getByRole('textbox', { name: 'Email', exact: true }).fill(SignUp1config.member.email);
    await page.getByRole('textbox', { name: 'Address', exact: true }).fill(SignUp1config.member.address);
    await page.getByRole('textbox', { name: 'City', exact: true }).fill(SignUp1config.member.city);
    await page.getByRole('button', { name: 'Create Member', exact: true }).click();

    // 6. POS checkout / Sell membership plan
    console.log('Step 6: Complete POS checkout for member...');
    const openPosButton = page.getByRole('button', { name: 'Open POS', exact: true });
    await expect(openPosButton).toBeVisible({ timeout: 10000 });
    await openPosButton.click();
    await page.waitForTimeout(5000);

    // Select created membership plan in sale drawer
    const planItem = page.locator('button').filter({ hasText: SignUp1config.plan.name }).first();
    await expect(planItem).toBeVisible();
    await planItem.click();
    await page.waitForTimeout(1000);
    // Add subscription to cart
    await page.getByRole('button', { name: 'Add Subscription to Cart', exact: true }).click();
    await page.waitForTimeout(2000);

    // Complete sale
    const completeSaleBtn = page.getByRole('button', { name: /Complete Sale/i });
    await expect(completeSaleBtn).toBeVisible();
    await completeSaleBtn.click();

    // Verify invoice generation and successful checkout
    console.log('Waiting for payment invoice receipt...');
    const doneBtn = page.getByRole('button', { name: 'Done', exact: true });
    await expect(doneBtn).toBeVisible({ timeout: 20000 });

    console.log('POS checkout successful. Invoice generated!');
    await doneBtn.click();
    await page.waitForTimeout(2000);
  });

});
