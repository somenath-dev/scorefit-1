import { test, expect } from '@playwright/test';
import * as fs from 'fs';


test('inspect attendance page and manual punch modal', async ({ page }) => {
    // 1. Navigate to /members to trigger login
    await page.goto('https://scorefit-dev.web.app/members');
    
    // Wait for initial page load progress bar to be hidden.
    try {
        await page.getByRole('progressbar').waitFor({ state: 'hidden', timeout: 8000 });
    } catch (e) {
        await page.reload();
        await page.getByRole('progressbar').waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
    }
    
    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.waitFor({ state: 'visible', timeout: 15000 });
    
    // Fill credentials
    await page.getByRole('textbox', { name: 'info@fitzo.com' }).fill('som.live2023@gmail.com');
    await page.getByRole('textbox', { name: '******' }).fill('87654321');
    await page.getByRole('checkbox', { name: 'Keep me signed in' }).check();
    await signInButton.click();
    
    // Wait for /members dashboard
    await page.waitForURL('**/members', { timeout: 15000 });
    
    // Now navigate to /attendance
    await page.goto('https://scorefit-dev.web.app/attendance');
    
    // Wait for attendance page contents to load
    const manualPunchBtn = page.getByRole('button', { name: /manual punch/i });
    await manualPunchBtn.waitFor({ state: 'visible', timeout: 15000 });
    
    // Click manual punch button
    await manualPunchBtn.click();
    
    // Wait for modal to render
    await page.waitForTimeout(3000);

    // Navigate to /members page
    await page.goto('https://scorefit-dev.web.app/members');
    
    // Wait for the members table to load
    await page.waitForTimeout(5000);
    
    // Dump first 30 member rows (name and status) from the table
    const membersList = await page.evaluate(() => {
        // Find rows in the data grid or table
        const rows = Array.from(document.querySelectorAll('.MuiDataGrid-row'));
        return rows.map(row => {
            const nameEl = row.querySelector('[data-field="name"], [data-field="actorName"], .MuiDataGrid-cell--textLeft');
            const statusEl = row.querySelector('[data-field="status"], [data-field="membershipStatus"]');
            return {
                text: row.textContent.trim(),
                name: nameEl ? nameEl.textContent.trim() : 'Unknown',
                status: statusEl ? statusEl.textContent.trim() : 'Unknown'
            };
        });
    });
    
    console.log('--- MEMBERS FROM MEMBERS PAGE ---');
    console.log(JSON.stringify(membersList.slice(0, 30), null, 2));
    console.log('---------------------------------');
});
