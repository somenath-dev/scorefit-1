
import { test, expect } from '@playwright/test';

test('should successfully add a new member and verify them in the list', async ({ page }) => {
    // 1. Navigate to the members page (triggers auth redirect)
    await page.goto('https://scorefit-dev.web.app/members');
    
    // 2. Perform Sign-in (Using the exact textbox identifiers from the snapshot)
    await page.getByRole('textbox', { name: 'info@fitzo.com' }).fill('som.live2023@gmail.com');
    await page.getByRole('textbox', { name: '******' }).fill('87654321');
    
    // Check the "Keep me signed in" box
    await page.getByRole('checkbox', { name: 'Keep me signed in' }).check();
    
    // Click the Sign in button
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    
    // Wait for the URL to change back to the members dashboard to ensure login succeeded
    await page.waitForURL('**/members');
    
    // 3. Click "Add member" button
    const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
    await addMemberButton.click();
    
    // Generate dynamic valid test data
    const uniqueSuffix = Date.now().toString().slice(-4);
    const memberName = `John Doe ${uniqueSuffix}`;
    const phoneNumber = `98765${uniqueSuffix}`;
    const email = `john.doe.${uniqueSuffix}@example.com`;
    
    // 4. Fill in the member details
    await page.getByLabel(/name/i).fill(memberName);
    await page.getByLabel(/phone/i).fill(phoneNumber);
    await page.getByLabel(/date of birth/i).fill('1995-05-15');
    
    // Select Gender
    await page.getByLabel(/gender/i).click();
    await page.locator('role=option').filter({ hasText: /^male$/i }).click();
    
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/address/i).fill('123 Main Street');
    await page.getByLabel(/city/i).fill('New York');
    
    // 5. Click the "Create" button
    const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
    await createButton.click();
    
    // 6. In the "Start a sale" window/modal, click "Not Now" button
    const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
    await notNowButton.click();
    
    // 7. Assert whether the member is present on the all members window/list
    const memberInList = page.getByText(memberName);
    await expect(memberInList).toBeVisible({ timeout: 7000 });
});