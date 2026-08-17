const { test, expect } = require('@playwright/test');
const config = require('./attendance-negative-config.js');

test.describe('ScoreFit Attendance Negative Flow E2E Tests', () => {
    let page;

    test.beforeAll(async ({ browser }, testInfo) => {
        // Increase timeout for the login sequence
        test.setTimeout(60000);
        // Create page and sign in once for the entire suite
        page = await browser.newPage();
        await page.goto('https://scorefit-dev.web.app/members');
        await page.waitForTimeout(3000);
        
        if (page.url().includes('/signin')) {
            const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
            await page.getByRole('textbox', { name: 'info@fitzo.com' }).fill(config.credentials.email);
            await page.getByRole('textbox', { name: '******' }).fill(config.credentials.password);
            await page.getByRole('checkbox', { name: 'Keep me signed in' }).check();
            await signInButton.click();
            await page.waitForURL('**/members', { timeout: 30000 });
        }
    });

    test.afterAll(async () => {
        if (page) {
            await page.close();
        }
    });

    test('TC-NEG-ATT-02: Manual Punch with Missing Required Fields', async () => {
        console.log('Running TC-NEG-ATT-02...');
        await page.goto(config.urls.attendance);
        await page.waitForTimeout(2000);

        // Click Manual Punch button
        const manualPunchBtn = page.getByRole('button', { name: /manual punch/i });
        await expect(manualPunchBtn).toBeVisible({ timeout: 10000 });
        await manualPunchBtn.click();
        await page.waitForTimeout(1500);

        // Scope to dialog
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();

        // Assert that the Save button is disabled because no person is selected
        const saveButton = dialog.getByRole('button', { name: 'Save', exact: true });
        await expect(saveButton).toBeDisabled();
    });

    test('TC-NEG-ATT-06: Redeem Expired Member Session', async () => {
        console.log('Running TC-NEG-ATT-06...');
        await page.goto(config.urls.memberSessions);
        await page.waitForTimeout(2000);

        // Find expired session or search for it
        const expiredStatus = page.locator('text=/expired/i').first();
        if (await expiredStatus.isVisible()) {
            // Find parent row or card and assert Redeem button is disabled or hidden
            const container = page.locator('tr, div.MuiCard-root, div.card').filter({ hasText: /expired/i }).first();
            const redeemBtn = container.getByRole('button', { name: /redeem/i });
            if (await redeemBtn.isVisible()) {
                await expect(redeemBtn).toBeDisabled();
            } else {
                await expect(redeemBtn).not.toBeVisible();
            }
        }
    });

    test('TC-NEG-ATT-07: Redeem Upcoming Member Session', async () => {
        console.log('Running TC-NEG-ATT-07...');
        await page.goto(config.urls.memberSessions);
        await page.waitForTimeout(2000);

        // Find upcoming session or search for it
        const upcomingStatus = page.locator('text=/upcoming/i').first();
        if (await upcomingStatus.isVisible()) {
            const container = page.locator('tr, div.MuiCard-root, div.card').filter({ hasText: /upcoming/i }).first();
            const redeemBtn = container.getByRole('button', { name: /redeem/i });
            if (await redeemBtn.isVisible()) {
                await expect(redeemBtn).toBeDisabled();
            } else {
                await expect(redeemBtn).not.toBeVisible();
            }
        }
    });

    test('TC-NEG-ATT-08: Redeem Completed Member Session', async () => {
        console.log('Running TC-NEG-ATT-08...');
        await page.goto(config.urls.memberSessions);
        await page.waitForTimeout(2000);

        // Find completed session or search for it
        const completedStatus = page.locator('text=/completed/i').first();
        if (await completedStatus.isVisible()) {
            const container = page.locator('tr, div.MuiCard-root, div.card').filter({ hasText: /completed/i }).first();
            const redeemBtn = container.getByRole('button', { name: /redeem/i });
            if (await redeemBtn.isVisible()) {
                await expect(redeemBtn).toBeDisabled();
            } else {
                await expect(redeemBtn).not.toBeVisible();
            }
        }
    });
});
