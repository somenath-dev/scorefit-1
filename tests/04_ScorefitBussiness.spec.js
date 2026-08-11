
import {test,expect} from '@playwright/test'


test("Test for Scorefit bussiness",async({page})=>{
    await page.goto("https://scorefit-dev.web.app/signin?callbackUrl=%2F");
    //get the page url
    let actUrl = await page.url();
    console.log("actual page url is: "+actUrl);

    //validation of Url
    await expect(page).toHaveURL("https://scorefit-dev.web.app/signin?callbackUrl=%2F");

    //get the page tilte
    let actTitle= await page.title();
    console.log("actual page title is :"+actTitle);

    //validation of Title

    await expect(page).toHaveTitle("ScoreFit Business");

    // now test for sign up
    await page.locator("//a [text()='Sign up']").click();

    await page.waitForTimeout(1500);

    //now navigated to sign in page ,, validation
    let SigninUrl = await page.url();
    console.log("actual page url is: "+SigninUrl);
    //for validation
    await expect(page).toHaveURL("https://scorefit-dev.web.app/signup");

    //now let fill the from
    await  page.locator("//input[@name='email']").fill("Testdemo@gmail.com");

    await page.locator("//input[@name='password']").fill("abc12345");

    await page.locator("//input[@name='confirmPassword']").fill("abc12345");

    await  page.locator("//input[@type='checkbox']").click();

    await  page.locator("//button[@type='submit']").click();

    //now navigated to the nest page
    //await page.waitForTimeout(15000);

      const errorMessage = page.locator("//div[contains(text(),'An account with this email already exists.')]"); // Replace with your actual CSS/XPath
  await expect(errorMessage).toHaveText('An account with this email already exists.');
});

test('should successfully add a new member and verify them in the list', async ({ page }) => {
    // 1. Navigate to the members page
    await page.goto('https://scorefit-dev.web.app/members');
    
    // 2. Click "Add member" button
    // Exact matching handles cases where text might be "Add Member" or "Add Membership"
    const addMemberButton = page.locator("//button[@aria-label='Add Member']//*[name()='svg']");
    await addMemberButton.click();
    
    // Generate dynamic valid test data
    const uniqueSuffix = Date.now().toString().slice(-4);
    const memberName = `John Doe ${uniqueSuffix}`;
    const phoneNumber = `98765${uniqueSuffix}`;
    const email = `john.doe.${uniqueSuffix}@example.com`;
    
    // 3. Fill in the member details
    await page.getByLabel(/name/i).fill(memberName);
    await page.getByLabel(/phone/i).fill(phoneNumber);
    
    // Date fields often expect 'YYYY-MM-DD' via .fill(), but if it's a custom picker, 
    // it may require sequential typing. Using .fill() is the correct starting point.
    await page.getByLabel(/date of birth/i).fill('1995-05-15');
    
    // CRITICAL FIX: If the Gender field is a standard <select> dropdown, use selectOption.
    // If it's a custom React/Material-UI dropdown, clicking the label and then the option is correct.
    // I've kept your custom dropdown logic but made the option locator more robust.
    await page.getByLabel(/gender/i).click();
    await page.locator('role=option').filter({ hasText: /^male$/i }).click();
    
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/address/i).fill('123 Main Street');
    await page.getByLabel(/city/i).fill('New York');
    
    // 4. Click the "Create" button
    // Using exact match ensures you don't accidentally click something like "Create Account"
    const createButton = page.getByRole('button', { name: 'Create', exact: true });
    await createButton.click();
    
    // 5. In the "Start a sale" window/modal, click "Not Now" button
    // Modals can take a split second to animate. The 'Not Now' role button handles this well.
    const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
    await notNowButton.click();
    
    // 6. Assert whether the member is present on the all members window/list
    // Using page.getByText() directly on dynamic strings works, but adding an explicit 
    // timeout ensures the list has refreshed after the modal closes.
    const memberInList = page.getByText(memberName);
    await expect(memberInList).toBeVisible({ timeout: 7000 });
});

     //get the page priceurl
   /* let priceUrl = await page.url();
    console.log("actual page priceurl is: "+priceUrl);

    //validation of Url
    await expect(page).toHaveURL("https://scorefit-dev.web.app/pricing");

      //get the  price page tilte
    let priceTitle= await page.title();
    console.log("actual page title is :"+priceTitle);

    //validation of Title

    await expect(page).toHaveTitle("ScoreFit Business");*/


    





