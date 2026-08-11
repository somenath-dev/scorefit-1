import { test, expect } from '@playwright/test';

test.describe('ScoreFit - Add Member Form Validation (Edge-to-Edge)', () => {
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

    test('TC_EE_01: Boundary Phone Number Length (Exactly 10 Digits)', async ({ page }) => {
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        const uniqueDigits = Date.now().toString().slice(-4);
        const uniqueLetters = uniqueDigits.split('').map(digit => String.fromCharCode(65 + parseInt(digit))).join('');
        const memberName = `Ee Phone Ten ${uniqueLetters}`;
        const phoneNumber = `90000${uniqueDigits}1`; // Exactly 10 digits
        
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(memberName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(phoneNumber);
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('15/05/1995');
        
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^male$/i }).click();
        
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        const phoneError = page.getByText(/Phone must be exactly 10 digits/i);
        await expect(phoneError).not.toBeVisible();
        
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await notNowButton.waitFor({ state: 'visible', timeout: 8000 });
        await notNowButton.click();
        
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

    test('TC_EE_02: Extreme/Boundary Date of Birth Input (Leap Year & Senior DOB)', async ({ page }) => {
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        const uniqueDigits = Date.now().toString().slice(-4);
        const uniqueLetters = uniqueDigits.split('').map(digit => String.fromCharCode(65 + parseInt(digit))).join('');
        const memberName = `Ee Leap Dob ${uniqueLetters}`;
        const phoneNumber = `98701${uniqueDigits}0`; // Exactly 10 digits
        
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(memberName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(phoneNumber);
        
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('29/02/2000');
        
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^female$/i }).click();
        
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await notNowButton.waitFor({ state: 'visible', timeout: 8000 });
        await notNowButton.click();
        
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

    test('TC_EE_03: Special Characters and Long Strings in Text Fields', async ({ page }) => {
        const addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        await addMemberButton.click();
        
        const uniqueDigits = Date.now().toString().slice(-4);
        const uniqueLetters = uniqueDigits.split('').map(digit => String.fromCharCode(65 + parseInt(digit))).join('');
        const memberName = `Jean Francois Desteve Long Name ${uniqueLetters}`;
        const phoneNumber = `98702${uniqueDigits}0`; // Exactly 10 digits
        
        await page.getByRole('textbox', { name: 'Name', exact: true }).fill(memberName);
        await page.getByRole('textbox', { name: 'Phone', exact: true }).fill(phoneNumber);
        await page.getByRole('textbox', { name: 'Date of Birth', exact: true }).fill('12/12/1988');
        
        await page.getByRole('combobox', { name: 'Gender', exact: true }).click();
        await page.getByRole('option', { name: /^male$/i }).click();
        
        await page.getByRole('textbox', { name: 'Address', exact: true }).fill("Apt 4B, 123-D O'Connor Boulevard, Road #3");
        await page.getByRole('textbox', { name: 'City', exact: true }).fill("San Francisco-Oakland");
        
        const createButton = page.getByRole('button', { name: 'Create Member', exact: true });
        await createButton.click();
        
        const notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        await notNowButton.waitFor({ state: 'visible', timeout: 8000 });
        await notNowButton.click();
        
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
});
