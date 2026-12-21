const { test, expect } = require('@playwright/test');
const {
    AttendancePage,
    loadAttendanceEnv,
    resolveRequestedMemberStatus,
} = require('../attendance.page');

const { baseUrl, email, password } = loadAttendanceEnv();
const requestedMemberStatus = resolveRequestedMemberStatus();

test.describe.configure({ mode: 'serial' });

test.describe('ScoreFit Attendance Positive Flow E2E Tests', () => {
    let page;
    let attendancePage;
    let crmMembers = [];

    test.beforeAll(async ({ browser }) => {
        test.setTimeout(90000);
        page = await browser.newPage();
        attendancePage = new AttendancePage(page, baseUrl);
        await attendancePage.signIn(email, password);
        await attendancePage.ensureMainBranch();

        // Only visit /members when a specific CRM status filter (active/inactive/expired) is requested.
        // Default ("all") goes directly to /attendance and selects any member from the Manual Punch dialog.
        if (requestedMemberStatus !== 'all') {
            crmMembers = await attendancePage.getMembersFromCRM(requestedMemberStatus);
        }
    });

    test.afterAll(async () => {
        if (page) {
            await page.close();
        }
    });

    test('TC-POS-ATT-01: Create Manual Member Check-In', async () => {
        test.skip(
            requestedMemberStatus !== 'all' && crmMembers.length === 0,
            `No members found in CRM (Main Branch) for status filter "${requestedMemberStatus}".`
        );

        let selectedMember;

        await test.step('Open Attendance page and punch any member from Manual Punch dialog', async () => {
            await attendancePage.openAttendance();
            selectedMember = await attendancePage.performManualPunch({
                type: 'member',
                candidates: crmMembers,
                notes: `Member Check-In Test (${selectedMemberStatusLabel(requestedMemberStatus)})`,
            });
        });

        await test.step('Verify check-in record appears in attendance table', async () => {
            await expect(attendancePage.attendanceTable.getByText(selectedMember.name).first()).toBeVisible({
                timeout: 15000,
            });
        });
    });

    test('TC-POS-ATT-02: Create Manual Staff Check-In', async () => {
        let selectedStaff;

        await test.step('Open Attendance page, switch Manual Punch to Staff, and punch any gym staff', async () => {
            await attendancePage.openAttendance();
            selectedStaff = await attendancePage.performManualPunch({
                type: 'staff',
                notes: 'Staff Check-In Test',
            });
        });

        await test.step('Verify staff check-in record appears in attendance table', async () => {
            await expect(attendancePage.attendanceTable.getByText(selectedStaff.name).first()).toBeVisible({
                timeout: 15000,
            });
        });
    });

    test('TC-POS-ATT-03: Verify Staff Shift Pairing', async () => {
        await test.step('Open Tracking page and reset to clocked-out state if needed', async () => {
            await attendancePage.openTracking();
            if (await attendancePage.clockOutButton.isVisible({ timeout: 3000 }).catch(() => false)) {
                await attendancePage.clockOutButton.click();
                await expect(attendancePage.clockInButton).toBeVisible({ timeout: 10000 });
            }
        });

        await test.step('Clock in and verify button switches to Clock Out', async () => {
            await expect(attendancePage.clockInButton).toBeVisible({ timeout: 10000 });
            await attendancePage.clockInButton.click();
            await expect(attendancePage.clockOutButton).toBeVisible({ timeout: 10000 });
        });

        await test.step('Clock out and verify button switches back to Clock In', async () => {
            await attendancePage.clockOutButton.click();
            await expect(attendancePage.clockInButton).toBeVisible({ timeout: 10000 });
        });
    });

    test('TC-POS-ATT-04: Verify Attendance Analytics & Reports', async () => {
        await attendancePage.openReports();

        await expect(page.getByRole('heading', { name: 'Reports' })).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Snoozers (inactive members)')).toBeVisible({ timeout: 10000 });
        await expect(page.getByText('Floor density heatmap')).toBeVisible({ timeout: 10000 });
        await expect(page.getByText('Attendance rate (MTD)')).toBeVisible({ timeout: 10000 });
    });
});

function selectedMemberStatusLabel(status) {
    return status.charAt(0).toUpperCase() + status.slice(1);
}
