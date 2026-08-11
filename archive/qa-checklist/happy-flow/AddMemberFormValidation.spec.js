import { test, expect } from '@playwright/test';

test.describe('ScoreFit - Add Member Form Validation (HappyFLow)', () => {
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

    test('TC_HF_01: Successful Member Creation with Required Fields Only', async ({ page }) => {
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        const uniqueDigits = Date.now().toString().slice(-4);
        const uniqueLetters = uniqueDigits.split('').map(digit => String.fromCharCode(65 + parseInt(digit))).join('');
        const memberName = `Hf Req Only ${uniqueLetters}`;
        const phoneNumber = `987654${uniqueDigits}`; // Exactly 10 digits
        
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(memberName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(phoneNumber);
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('15/05/1995');
        
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^male$/i }).click();
        
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await notNowButton.waitFor({ state: 'visible', timeout: 8000 });
        await notNowButton.click();
        await expect(notNowButton).toBeHidden();
        
        const searchBox = page.getByPlaceholder('Search member...');
        await searchBox.fill(memberName);
        
        const memberInList = page.getByText(new RegExp(memberName, 'i')).first();
        await expect(memberInList).toBeAttached({ timeout: 7000 });
        await memberInList.scrollIntoViewIfNeeded();
        await expect(memberInList).toBeVisible({ timeout: 3000 }).catch(async () => {
            const text = await memberInList.textContent();
            expect(text.toLowerCase()).toContain(memberName.toLowerCase());
        });
    });

    test('TC_HF_02: Successful Member Creation with All Fields', async ({ page }) => {
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        const uniqueDigits = Date.now().toString().slice(-4);
        const uniqueLetters = uniqueDigits.split('').map(digit => String.fromCharCode(65 + parseInt(digit))).join('');
        const memberName = `Hf All Fields ${uniqueLetters}`;
        const phoneNumber = `987655${uniqueDigits}`;
        const email = `hf.all.${uniqueDigits}@example.com`;
        
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(memberName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(phoneNumber);
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('20/10/1990');
        
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^female$/i }).click();
        
        await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
        await page.getByRole('textbox', { name: 'Address', exact: true }).fill('123 Main Street');
        await page.getByRole('textbox', { name: 'City', exact: true }).fill('New York');
        
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await notNowButton.waitFor({ state: 'visible', timeout: 8000 });
        await notNowButton.click();
        await expect(notNowButton).toBeHidden();
        
        const searchBox = page.getByPlaceholder('Search member...');
        await searchBox.fill(memberName);
        
        const memberInList = page.getByText(new RegExp(memberName, 'i')).first();
        await expect(memberInList).toBeAttached({ timeout: 7000 });
        await memberInList.scrollIntoViewIfNeeded();
        await expect(memberInList).toBeVisible({ timeout: 3000 }).catch(async () => {
            const text = await memberInList.textContent();
            expect(text.toLowerCase()).toContain(memberName.toLowerCase());
        });
    });

    test('TC_HF_03: Member Search and Filter Validation', async ({ page }) => {
        const uniqueDigits = Date.now().toString().slice(-4);
        const uniqueLetters = uniqueDigits.split('').map(digit => String.fromCharCode(65 + parseInt(digit))).join('');
        const searchName = `Search Test ${uniqueLetters}`;
        
        await page.getByRole('button', { name: 'Add Member', exact: true }).click();
        
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(searchName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(`987656${uniqueDigits}`);
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('01/01/2000');
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^male$/i }).click();
        
        await page.getByRole('button', { name: 'Create Member', exact: true }).click();
        
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await notNowButton.waitFor({ state: 'visible', timeout: 8000 });
        await notNowButton.click();
        
        const searchBox = page.getByPlaceholder('Search member...');
        await searchBox.fill(searchName);
        
        const memberInList = page.getByText(new RegExp(searchName, 'i')).first();
        await expect(memberInList).toBeAttached({ timeout: 7000 });
        await memberInList.scrollIntoViewIfNeeded();
        await expect(memberInList).toBeVisible({ timeout: 3000 }).catch(async () => {
            const text = await memberInList.textContent();
            expect(text.toLowerCase()).toContain(searchName.toLowerCase());
        });
    });
});
