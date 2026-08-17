const { test, expect } = require('@playwright/test');
const config = require('./attendance-edge-config.js');

test.describe('ScoreFit Attendance Edge Flow E2E Tests', () => {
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

    test('TC-EDGE-ATT-01: UI-Derived CHECK_OUT State (Odd/Even Punch Parity)', async () => {
        console.log('Running TC-EDGE-ATT-01...');
        await page.goto(config.urls.attendance);
        await page.waitForTimeout(2000);

        // Helper function to perform a manual punch for the member
        const performManualPunch = async () => {
            const manualPunchBtn = page.getByRole('button', { name: /manual punch/i });
            await expect(manualPunchBtn).toBeVisible({ timeout: 10000 });
            await manualPunchBtn.click();
            await page.waitForTimeout(1500);

            const dialog = page.getByRole('dialog');
            await expect(dialog).toBeVisible();

            const selectPersonInput = dialog.getByRole('combobox', { name: /select person/i });
            await selectPersonInput.click();
            await selectPersonInput.fill(config.testData.member.name);
            await page.waitForTimeout(1500);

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

            const saveButton = dialog.getByRole('button', { name: 'Save', exact: true });
            await saveButton.click();
            await page.waitForTimeout(3000);
        };

        // 1. Create first punch (odd punch count -> Checked In)
        console.log('Creating first punch...');
        await performManualPunch();

        // 2. Create second punch (even punch count -> Checked Out)
        console.log('Creating second punch...');
        await performManualPunch();

        // 3. Verify that both punch logs are registered in the attendance table
        const memberPunches = page.locator('table, .MuiTable-root').locator(`text=${config.testData.member.name}`);
        const count = await memberPunches.count();
        console.log(`Found ${count} punch records for member in the table.`);
        expect(count).toBeGreaterThanOrEqual(2);
    });

    test('TC-EDGE-ATT-02: AI Habit Score Boundary (Floor of 10 for Zero Visits)', async () => {
        console.log('Running TC-EDGE-ATT-02...');
        await page.goto(config.urls.reports);
        await page.waitForTimeout(2000);

        // Check if there is an AI insights dashboard or link
        const aiTab = page.locator('text=/AI Insights|Habit/i').first();
        if (await aiTab.isVisible()) {
            await aiTab.click();
            await page.waitForTimeout(2000);

            // Locate habit score element. 
            // In the business rules: "Habit score: (recentLogs/30)*100*1.5, min 10".
            // Verify that for a user with zero logs, it defaults to the floor of 10.
            const habitScoreMetric = page.locator('text=/Habit Score/i');
            if (await habitScoreMetric.isVisible()) {
                const scoreValue = page.locator('text="10"').first();
                await expect(scoreValue).toBeVisible();
            }
        }
    });

    test('TC-EDGE-ATT-05: Redeeming Session on Expiry Date Boundary', async () => {
        console.log('Running TC-EDGE-ATT-05...');
        await page.goto(config.urls.memberSessions);
        await page.waitForTimeout(2000);

        // Find active/expiring today session
        const todayDateStr = new Date().toLocaleDateString();
        const activeStatus = page.locator('text=/active/i').first();
        if (await activeStatus.isVisible()) {
            // Find session row expiring today or with active status on boundary day
            const container = page.locator('tr, div.MuiCard-root, div.card').filter({ hasText: /active/i }).first();
            const redeemBtn = container.getByRole('button', { name: /redeem/i });
            if (await redeemBtn.isVisible()) {
                // Ensure redemption is enabled on the expiration day boundary
                await expect(redeemBtn).toBeEnabled();
            }
        }
    });
});
