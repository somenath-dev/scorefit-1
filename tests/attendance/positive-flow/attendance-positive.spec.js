import { test, expect } from '@playwright/test';
const config = require('./attendance-config');

test.describe.configure({ mode: 'serial' });

test.describe('ScoreFit Attendance Positive Flow E2E Tests', () => {
    let page;

    test.beforeAll(async ({ browser }) => {
        // Create page and sign in once for the entire suite
        page = await browser.newPage();
        await page.goto('https://scorefit-dev.web.app/members');
        // Wait for potential redirect
        await page.waitForTimeout(3000);
        
        if (page.url().includes('/signin')) {
            const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
            await page.getByRole('textbox', { name: 'info@fitzo.com' }).fill(config.credentials.email);
            await page.getByRole('textbox', { name: '******' }).fill(config.credentials.password);
            await page.getByRole('checkbox', { name: 'Keep me signed in' }).check();
            await signInButton.click();
            await page.waitForURL('**/members', { timeout: 15000 });
        }
    });

    test.afterAll(async () => {
        if (page) {
            await page.close();
        }
    });

    test('TC-POS-ATT-01: Create Manual Member Check-In', async () => {
        await page.goto(config.urls.attendance);
        await page.waitForTimeout(2000);

        // Click Manual Punch button
        const manualPunchBtn = page.getByRole('button', { name: /manual punch/i });
        await manualPunchBtn.click();
        await page.waitForTimeout(1500);

        // Scope to dialog
        const dialog = page.getByRole('dialog');

        // Open Select Person Autocomplete dropdown
        const selectPersonInput = dialog.getByRole('combobox', { name: /select person/i });
        await selectPersonInput.click();
        await selectPersonInput.fill(config.testData.member.name);
        await page.waitForTimeout(1500);

        // Click the matching option
        await page.evaluate((targetName) => {
            const option = Array.from(document.querySelectorAll('[role="option"], .MuiAutocomplete-option')).find(el => 
                el.textContent.trim().toLowerCase().includes(targetName.toLowerCase())
            );
            if (option) {
                option.click();
                return true;
            }
            return false;
        }, config.testData.member.name);
        await page.waitForTimeout(800);

        // Fill notes
        const notesInput = dialog.locator('input[id*="notes"], input[placeholder*="Notes"], input[id="_r_3p_"]').first();
        if (await notesInput.isVisible()) {
            await notesInput.fill(config.testData.member.notes);
        }
        await page.waitForTimeout(500);

        // Save
        const saveButton = dialog.getByRole('button', { name: 'Save', exact: true });
        await saveButton.click();
        await page.waitForTimeout(3000);

        // Verification: ensure check-in record is in the table
        const memberCell = page.getByText(config.testData.member.name).first();
        await expect(memberCell).toBeVisible();
    });

    test('TC-POS-ATT-02: Create Manual Staff Check-In', async () => {
        await page.goto(config.urls.attendance);
        await page.waitForTimeout(2000);

        // Click Manual Punch button
        const manualPunchBtn = page.getByRole('button', { name: /manual punch/i });
        await manualPunchBtn.click();
        await page.waitForTimeout(1500);

        // Scope to dialog
        const dialog = page.getByRole('dialog');

        // Select Type as Staff
        const typeDropdown = dialog.getByRole('combobox', { name: /type/i }).or(dialog.locator('div[role="combobox"]').first());
        await typeDropdown.click();
        await page.waitForTimeout(800);
        await page.evaluate(() => {
            const option = Array.from(document.querySelectorAll('[role="option"], .MuiMenuItem-root')).find(el => el.textContent.trim().toLowerCase() === 'staff');
            if (option) option.click();
        });
        await page.waitForTimeout(800);

        // Open Select Person Autocomplete dropdown
        const selectPersonInput = dialog.getByRole('combobox', { name: /select person/i });
        await selectPersonInput.click();
        await selectPersonInput.fill(config.testData.staff.name);
        await page.waitForTimeout(1500);

        // Click the matching option
        await page.evaluate((targetName) => {
            const option = Array.from(document.querySelectorAll('[role="option"], .MuiAutocomplete-option')).find(el => 
                el.textContent.trim().toLowerCase().includes(targetName.toLowerCase())
            );
            if (option) {
                option.click();
                return true;
            }
            return false;
        }, config.testData.staff.name);
        await page.waitForTimeout(800);

        // Fill notes
        const notesInput = dialog.locator('input[id*="notes"], input[placeholder*="Notes"], input[id="_r_3p_"]').first();
        if (await notesInput.isVisible()) {
            await notesInput.fill(config.testData.staff.notes);
        }
        await page.waitForTimeout(500);

        // Save
        const saveButton = dialog.getByRole('button', { name: 'Save', exact: true });
        await saveButton.click();
        await page.waitForTimeout(3000);

        // Verification: ensure check-in record is in the table
        const staffCell = page.getByText(config.testData.staff.name).first();
        await expect(staffCell).toBeVisible();
    });

    test('TC-POS-ATT-03: Verify Staff Shift Pairing', async () => {
        await page.goto(config.urls.tracking);
        await page.waitForTimeout(2000);

        // Check the state of Clock In / Clock Out button.
        // If already clocked in, clock out first to reset.
        const clockOutBtn = page.getByRole('button', { name: 'Clock Out', exact: true });
        if (await clockOutBtn.isVisible()) {
            await clockOutBtn.click();
            await page.waitForTimeout(2000);
        }

        // Perform clock in
        const clockInBtn = page.getByRole('button', { name: 'Clock In', exact: true });
        await expect(clockInBtn).toBeVisible();
        await clockInBtn.click();
        await page.waitForTimeout(2000);

        // Verify button changes to Clock Out
        await expect(page.getByRole('button', { name: 'Clock Out', exact: true })).toBeVisible();

        // Perform clock out
        await page.getByRole('button', { name: 'Clock Out', exact: true }).click();
        await page.waitForTimeout(2000);

        // Verify button changes back to Clock In
        await expect(page.getByRole('button', { name: 'Clock In', exact: true })).toBeVisible();
    });

    test('TC-POS-ATT-04: Verify Attendance Analytics & Reports', async () => {
        await page.goto(config.urls.reports);
        await page.waitForTimeout(2000);

        // Verify headings and elements
        await expect(page.getByRole('heading', { name: 'Reports' })).toBeVisible();
        await expect(page.getByText('Snoozers (inactive members)')).toBeVisible();
        await expect(page.getByText('Floor density heatmap')).toBeVisible();
        await expect(page.getByText('Attendance rate (MTD)')).toBeVisible();
    });
});
