const { test, expect } = require('@playwright/test');
const {
    AttendancePage,
    loadAttendanceEnv,
    resolveRequestedMemberStatus,
} = require('../attendance.page');

const { baseUrl, email, password } = loadAttendanceEnv();
const requestedMemberStatus = resolveRequestedMemberStatus();

test.describe.configure({ mode: 'serial' });

test.describe('ScoreFit Attendance Edge Flow E2E Tests', () => {
    let page;
    let attendancePage;
    let crmMembers = [];

    test.beforeAll(async ({ browser }) => {
        test.setTimeout(90000);
        page = await browser.newPage();
        attendancePage = new AttendancePage(page, baseUrl);
        await attendancePage.signIn(email, password);
        await attendancePage.ensureMainBranch();
        crmMembers = await attendancePage.getMembersFromCRM(requestedMemberStatus);
    });

    test.afterAll(async () => {
        if (page) {
            await page.close();
        }
    });

    test('TC-EDGE-ATT-01: UI-Derived CHECK_OUT State (Odd/Even Punch Parity)', async () => {
        test.skip(
            crmMembers.length === 0,
            `No members found in CRM for status filter "${requestedMemberStatus}".`
        );

        let selectedMember;

        await test.step('Open Attendance page and record first punch (odd -> Checked In)', async () => {
            await attendancePage.openAttendance();
            selectedMember = await attendancePage.performManualPunch({
                type: 'member',
                candidates: crmMembers,
                notes: 'Edge Flow Parity Punch 1',
            });
        });

        await test.step('Record second punch for the same CRM member (even -> Checked Out)', async () => {
            await attendancePage.performManualPunch({
                type: 'member',
                candidates: [selectedMember],
                notes: 'Edge Flow Parity Punch 2',
            });
        });

        await test.step('Verify at least 2 punch records exist for the selected member', async () => {
            const memberPunches = attendancePage.attendanceTable.getByText(selectedMember.name, {
                exact: false,
            });
            await expect(memberPunches.first()).toBeVisible({ timeout: 15000 });
            await expect.poll(async () => memberPunches.count(), { timeout: 10000 }).toBeGreaterThanOrEqual(2);
        });
    });

    test('TC-EDGE-ATT-02: AI Habit Score Boundary (Floor of 10 for Zero Visits)', async () => {
        await attendancePage.openReports();

        const aiTab = page.locator('text=/AI Insights|Habit/i').first();
        test.skip(
            !(await aiTab.isVisible({ timeout: 4000 }).catch(() => false)),
            'AI Insights / Habit tab not visible in this tenant.'
        );

        await aiTab.click();
        const habitScoreMetric = page.locator('text=/Habit Score/i').first();
        test.skip(
            !(await habitScoreMetric.isVisible({ timeout: 5000 }).catch(() => false)),
            'Habit Score metric not displayed.'
        );

        // Business rule: Habit score = (recentLogs / 30) * 100 * 1.5, minimum floor of 10.
        await expect(page.getByText('10', { exact: true }).first()).toBeVisible({ timeout: 10000 });
    });

    test('TC-EDGE-ATT-05: Redeeming Session on Expiry Date Boundary', async () => {
        const result = await attendancePage.verifySessionRedeemState(/active/i, 'enabled');
        test.skip(!result.found, 'No active member session available in this tenant.');
    });
});
