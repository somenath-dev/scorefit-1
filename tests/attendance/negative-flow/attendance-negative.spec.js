const { test, expect } = require('@playwright/test');
const { AttendancePage, loadAttendanceEnv } = require('../attendance.page');

const { baseUrl, email, password } = loadAttendanceEnv();

test.describe.configure({ mode: 'serial' });

test.describe('ScoreFit Attendance Negative Flow E2E Tests', () => {
    let page;
    let attendancePage;

    test.beforeAll(async ({ browser }) => {
        test.setTimeout(90000);
        page = await browser.newPage();
        attendancePage = new AttendancePage(page, baseUrl);
        await attendancePage.signIn(email, password);
        await attendancePage.ensureMainBranch();
    });

    test.afterAll(async () => {
        if (page) {
            await page.close();
        }
    });

    test('TC-NEG-ATT-02: Manual Punch with Missing Required Fields', async () => {
        await attendancePage.openAttendance();
        const dialog = await attendancePage.openManualPunchDialog();

        // Save must stay disabled when no person is selected
        const saveButton = dialog.getByRole('button', { name: 'Save', exact: true });
        await expect(saveButton).toBeDisabled();
        await attendancePage.closeManualPunchIfOpen();
    });

    test('TC-NEG-ATT-06: Redeem Expired Member Session', async () => {
        const result = await attendancePage.verifySessionRedeemState(/expired/i, 'blocked');
        test.skip(!result.found, 'No expired member session available in this tenant.');
    });

    test('TC-NEG-ATT-07: Redeem Upcoming Member Session', async () => {
        const result = await attendancePage.verifySessionRedeemState(/upcoming/i, 'blocked');
        test.skip(!result.found, 'No upcoming member session available in this tenant.');
    });

    test('TC-NEG-ATT-08: Redeem Completed Member Session', async () => {
        const result = await attendancePage.verifySessionRedeemState(/completed/i, 'blocked');
        test.skip(!result.found, 'No completed member session available in this tenant.');
    });
});
