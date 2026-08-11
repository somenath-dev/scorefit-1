import { test, expect } from '@playwright/test';

test.describe('ScoreFit - Add Member Form Validation (Negative Flow)', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('https://scorefit-dev.web.app/members');
        
        try {
            await page.getByRole('progressbar').waitFor({ state: 'hidden', timeout: 8000 });
        } catch (e) {
            await page.reload();
            await page.getByRole('progressbar').waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
        }
        
        const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
        const addMemberButton = page.getByRole('button', { name: /Add Member/i });
        
        await Promise.race([
            signInButton.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {}),
            addMemberButton.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {})
        ]);
        
        if (await signInButton.isVisible()) {
            await page.getByRole('textbox', { name: 'info@fitzo.com' }).fill('som.live2023@gmail.com');
            await page.getByRole('textbox', { name: '******' }).fill('87654321');
            await page.getByRole('checkbox', { name: 'Keep me signed in' }).check();
            await signInButton.click();
            
            try {
                await page.waitForURL('**/members', { timeout: 15000 });
            } catch (e) {
                await page.goto('https://scorefit-dev.web.app/members');
                await page.waitForURL('**/members');
            }
        }
    });

    test('TC_NF_01: Invalid Phone Number Validation (Less than 10 Digits)', async ({ page }) => {
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        const uniqueDigits = Date.now().toString().slice(-4);
        const uniqueLetters = uniqueDigits.split('').map(digit => String.fromCharCode(65 + parseInt(digit))).join('');
        const memberName = `Nf Phone Short ${uniqueLetters}`;
        const invalidPhoneNumber = '12345'; // Under 10 digits
        
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(memberName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(invalidPhoneNumber);
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('15/05/1995');
        
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^male$/i }).click();
        
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        const phoneError = page.getByText(/Phone must be exactly 10 digits/i);
        await expect(phoneError).toBeVisible();
    });

    test('TC_NF_02: Invalid Email Format Validation', async ({ page }) => {
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        const uniqueDigits = Date.now().toString().slice(-4);
        const uniqueLetters = uniqueDigits.split('').map(digit => String.fromCharCode(65 + parseInt(digit))).join('');
        const memberName = `Nf Bad Email ${uniqueLetters}`;
        const phoneNumber = `98703${uniqueDigits}0`; // Exactly 10 digits
        
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(memberName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(phoneNumber);
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('12/12/1988');
        
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^male$/i }).click();
        
        await page.getByRole('textbox', { name: 'Email', exact: true }).fill('invalidemail.com');
        
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await expect(notNowButton).not.toBeVisible();
    });

    test('TC_NF_03: Empty Mandatory Fields Submission', async ({ page }) => {
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await expect(notNowButton).not.toBeVisible();
    });
});
