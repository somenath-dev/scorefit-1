import { test, expect } from '@playwright/test';

// Reuse authenticated state
test.use({ storageState: 'playwright/.auth/user.json' });

test.describe('Members Module', () => {
    test.beforeEach(async ({ page }) => {
        // Navigate directly to members directory
        await page.goto('https://scorefit-dev.web.app/members');
    });

    test('should successfully create a new member', async ({ page }) => {
        // 1. Click "Add Member" button
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        // 2. Generate unique test data
        const uniqueSuffix = Date.now().toString().slice(-4);
        const memberName = `Test Member ${uniqueSuffix}`;
        const phoneNumber = `99900${uniqueSuffix}`;
        const email = `test.member.${uniqueSuffix}@example.com`;
        
        // 3. Fill in member details
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(memberName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(phoneNumber);
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('15/05/1995');
        
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^male$/i }).click();
        
        await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
        await page.getByRole('textbox', { name: 'Address', exact: true }).fill('123 Test St');
        await page.getByRole('textbox', { name: 'City', exact: true }).fill('New York');
        
        // 4. Submit Member Form
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        // 5. Dismiss "Start a sale" modal
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await notNowButton.waitFor({ state: 'visible', timeout: 5000 });
        await notNowButton.click();
        await expect(notNowButton).toBeHidden();
        
        // 6. Verify in list via search
        const searchBox = page.getByPlaceholder('Search member...');
        await searchBox.fill(memberName);
        const memberInList = page.getByText(memberName).first();
        await expect(memberInList).toBeVisible();
    });

    test('should pause/freeze an active member membership', async ({ page }) => {
        // Placeholder test for pausing membership:
        // 1. Select a member from the directory.
        // 2. Navigate to their profile / Tab details.
        // 3. Trigger Membership Pause (freeze).
        // 4. Validate pause status is reflected in the UI.
        console.log('Pause membership scenario outline');
    });
});
