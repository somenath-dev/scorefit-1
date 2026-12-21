const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { expect } = require('@playwright/test');

const TARGET_BRANCH_NAME = 'Main Branch';
const VALID_MEMBER_STATUSES = ['all', 'active', 'inactive', 'expired'];
const VALID_STAFF_STATUSES = ['all', 'active', 'inactive', 'archived'];

/**
 * Loads ScoreFit credentials and baseUrl strictly from the root .env.example file.
 * Uses dotenv.parse() so placeholder JIRA_* values do not overwrite process.env from .env.
 */
function loadAttendanceEnv() {
    const envExamplePath = path.resolve(__dirname, '../../.env.example');
    if (!fs.existsSync(envExamplePath)) {
        throw new Error(`Missing env file: ${envExamplePath}`);
    }

    const exampleEnv = dotenv.parse(fs.readFileSync(envExamplePath, 'utf8'));
    const baseUrl = (exampleEnv.BASE_URL || 'https://scorefit-dev.web.app').replace(/\/+$/, '');
    const email = exampleEnv.SCOREFIT_ATTENDANCE_EMAIL || exampleEnv.SCOREFIT_EMAIL;
    const password = exampleEnv.SCOREFIT_ATTENDANCE_PASSWORD || exampleEnv.SCOREFIT_PASSWORD;

    if (!email || !password) {
        throw new Error(
            `Missing SCOREFIT_ATTENDANCE_EMAIL/SCOREFIT_EMAIL or SCOREFIT_ATTENDANCE_PASSWORD/SCOREFIT_PASSWORD in ${envExamplePath}.`
        );
    }

    return { baseUrl, email, password, envExamplePath };
}

function resolveRequestedMemberStatus() {
    const raw = (process.env.CRM_MEMBER_STATUS || 'all').trim().toLowerCase();
    if (raw === 'any' || VALID_MEMBER_STATUSES.includes(raw)) {
        return raw;
    }
    throw new Error(
        `Invalid CRM_MEMBER_STATUS "${raw}". Expected one of: any, ${VALID_MEMBER_STATUSES.join(', ')}.`
    );
}

function resolveRequestedStaffStatus() {
    const raw = (process.env.CRM_STAFF_STATUS || 'active').trim().toLowerCase();
    if (raw === 'any' || VALID_STAFF_STATUSES.includes(raw)) {
        return raw;
    }
    throw new Error(
        `Invalid CRM_STAFF_STATUS "${raw}". Expected one of: any, ${VALID_STAFF_STATUSES.join(', ')}.`
    );
}

/**
 * Page Object Model for Attendance E2E flows with dynamic CRM member selection
 * across All, Active, Inactive, and Expired filters.
 */
class AttendancePage {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {string} baseUrl
     */
    constructor(page, baseUrl) {
        this.page = page;
        this.baseUrl = baseUrl.replace(/\/+$/, '');

        // Shared auth locators
        this.emailInput = page.locator(
            'input[type="email"], [placeholder*="info@fitzo.com"], [placeholder*="name@example.com"]'
        ).first();
        this.passwordInput = page.locator(
            'input[type="password"], [placeholder*="password"], [placeholder*="*"]'
        ).first();
        this.keepSignedInCheckbox = page.getByRole('checkbox', { name: /keep me signed in/i });
        this.signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
        this.progressbar = page.getByRole('progressbar');

        // Sidebar branch switcher
        this.branchSwitcher = page
            .getByRole('button', { name: /current branch/i })
            .or(page.locator('aside button, nav button').filter({ hasText: /branch/i }))
            .first();

        // Members & Staff CRM locators
        this.directoryRows = page.locator('.MuiDataGrid-row, tbody tr');
        this.memberRows = this.directoryRows;
        this.emptyState = page.getByText(/no rows|no members|no staff|no results/i).first();

        // Attendance & Manual Punch dialog locators
        this.manualPunchButton = page.getByRole('button', { name: /manual punch/i });
        this.dialog = page.getByRole('dialog');
        this.attendanceTable = page.locator('table, .MuiTable-root, .MuiDataGrid-root, [role="grid"]');

        // Tracking / Reports locators
        this.clockInButton = page.getByRole('button', { name: 'Clock In', exact: true });
        this.clockOutButton = page.getByRole('button', { name: 'Clock Out', exact: true });
    }

    async getBranchSwitcherLabel() {
        const ariaLabel = (await this.branchSwitcher.getAttribute('aria-label').catch(() => '')) || '';
        const text = (await this.branchSwitcher.textContent().catch(() => '')) || '';
        return `${ariaLabel} ${text}`.replace(/\s+/g, ' ').trim();
    }

    /**
     * Ensures the active branch is strictly "Main Branch" and never runs on another branch.
     */
    async ensureMainBranch(targetBranch = TARGET_BRANCH_NAME) {
        const branchPattern = new RegExp(targetBranch.replace(/\s+/g, '\\s+'), 'i');
        await this.branchSwitcher.waitFor({ state: 'visible', timeout: 15000 });

        const currentLabel = await this.getBranchSwitcherLabel();
        if (branchPattern.test(currentLabel)) {
            return currentLabel;
        }

        await this.branchSwitcher.click();
        const menuOption = this.page
            .getByRole('menuitem', { name: branchPattern })
            .or(this.page.getByRole('option', { name: branchPattern }))
            .first();

        if (!(await menuOption.isVisible({ timeout: 5000 }).catch(() => false))) {
            await this.page.keyboard.press('Escape').catch(() => {});
            throw new Error(
                `Unable to find "${targetBranch}" in branch switcher (currently "${currentLabel}"). Aborting to avoid running on another branch.`
            );
        }

        await menuOption.click();
        await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await expect
            .poll(async () => this.getBranchSwitcherLabel(), { timeout: 15000 })
            .toMatch(branchPattern);

        return this.getBranchSwitcherLabel();
    }

    /**
     * Verifies the sidebar branch switcher is still on "Main Branch" before continuing.
     */
    async assertOnMainBranch(targetBranch = TARGET_BRANCH_NAME) {
        const branchPattern = new RegExp(targetBranch.replace(/\s+/g, '\\s+'), 'i');
        if (!(await this.branchSwitcher.isVisible({ timeout: 5000 }).catch(() => false))) {
            return;
        }
        const currentLabel = await this.getBranchSwitcherLabel();
        if (!branchPattern.test(currentLabel)) {
            throw new Error(
                `Expected active branch to be "${targetBranch}", but found "${currentLabel}". Aborting to avoid touching another branch.`
            );
        }
    }

    async signIn(email, password) {
        await this.page.goto(`${this.baseUrl}/members`);
        await this.progressbar.waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});

        const redirectedToSignIn =
            this.page.url().includes('/signin') ||
            (await this.signInButton.isVisible().catch(() => false));

        if (redirectedToSignIn) {
            await this.emailInput.waitFor({ state: 'visible', timeout: 15000 });
            await this.emailInput.fill(email);
            await this.passwordInput.fill(password);

            if ((await this.keepSignedInCheckbox.count()) > 0) {
                await this.keepSignedInCheckbox.first().check({ force: true }).catch(() => {});
            }

            await this.signInButton.click();
            await this.page.waitForURL('**/members', { timeout: 25000 }).catch(async () => {
                await this.page.waitForFunction(() => !window.location.href.includes('signin'), {
                    timeout: 15000,
                });
            });
        }

        await this.ensureMainBranch();
    }

    async waitForMembersLoaded() {
        await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await Promise.race([
            this.memberRows.first().waitFor({ state: 'visible', timeout: 15000 }),
            this.emptyState.waitFor({ state: 'visible', timeout: 15000 }),
        ]).catch(() => {});
    }

    async openMembersCRM() {
        await this.assertOnMainBranch();
        let currentPath = '';
        try {
            currentPath = new URL(this.page.url()).pathname.replace(/\/+$/, '');
        } catch {
            currentPath = '';
        }
        if (currentPath !== '/members') {
            await this.page.goto(`${this.baseUrl}/members`);
        }
        await this.waitForMembersLoaded();
        await this.assertOnMainBranch();
    }

    async openStaffCRM() {
        await this.assertOnMainBranch();
        let currentPath = '';
        try {
            currentPath = new URL(this.page.url()).pathname.replace(/\/+$/, '');
        } catch {
            currentPath = '';
        }
        if (currentPath !== '/staff') {
            await this.page.goto(`${this.baseUrl}/staff`);
        }
        await this.waitForMembersLoaded();
        await this.assertOnMainBranch();
    }

    async applyDirectoryStatusFilter(status, validStatuses) {
        const normalized = status.trim().toLowerCase();
        if (!validStatuses.includes(normalized)) {
            throw new Error(
                `Unsupported filter "${status}". Expected one of: ${validStatuses.join(', ')}.`
            );
        }

        const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);
        const exactWithOptionalCount = new RegExp(`^${label}(\\s+\\d+)?$`, 'i');

        // Exclude header/banner/nav so the top-bar "Basic [Active]" billing pill is never clicked.
        const candidates = this.page
            .getByRole('tab', { name: exactWithOptionalCount })
            .or(this.page.getByRole('button', { name: exactWithOptionalCount }))
            .or(this.page.locator('.MuiChip-root').filter({ hasText: exactWithOptionalCount }));

        const candidateCount = await candidates.count();
        let filterControl = null;
        for (let i = 0; i < candidateCount; i++) {
            const el = candidates.nth(i);
            const isVisible = await el.isVisible().catch(() => false);
            if (!isVisible) continue;
            const insideShell = await el
                .evaluate((node) => Boolean(node.closest('header, nav, [role="banner"], [role="navigation"]')))
                .catch(() => true);
            if (!insideShell) {
                filterControl = el;
                break;
            }
        }

        if (!filterControl) {
            return { filterApplied: false, status: normalized };
        }

        await filterControl.click();
        await this.page.waitForTimeout(1000); // Allow client/server filter query to settle
        await this.waitForMembersLoaded();
        return { filterApplied: true, status: normalized };
    }

    /**
     * Clicks the CRM status filter pill/tab/button for all | active | inactive | expired.
     * Anchored regex ensures "Active" never matches "Inactive".
     */
    async applyMemberStatusFilter(status = 'all') {
        return this.applyDirectoryStatusFilter(status, VALID_MEMBER_STATUSES);
    }

    async applyStaffStatusFilter(status = 'active') {
        return this.applyDirectoryStatusFilter(status, VALID_STAFF_STATUSES);
    }

    async extractDisplayNameFromRow(row) {
        const nameCell = row
            .locator('[data-field="name"], [data-field="actorName"], [data-field="staff"], .MuiDataGrid-cell')
            .first();

        let rawName = '';
        const paragraphs = nameCell.locator('p');
        const pCount = await paragraphs.count();
        if (pCount > 0) {
            for (let i = 0; i < pCount; i++) {
                const candidate = ((await paragraphs.nth(i).textContent()) || '').trim();
                // Skip avatar initial badges (e.g. "S" or "EK") when a full name paragraph exists
                if (candidate.length <= 2 && i < pCount - 1) {
                    continue;
                }
                rawName = candidate;
                break;
            }
        } else if ((await nameCell.count()) > 0) {
            rawName = ((await nameCell.textContent()) || '').trim();
        } else {
            rawName = ((await row.locator('td').first().textContent()) || '').trim();
        }

        const firstLine = rawName.split(/[\n\r·•]/)[0] || '';
        return firstLine.replace(/\s*\+?\d{6,}$/, '').trim();
    }

    async readVisibleDirectoryRows(limit = 25) {
        const count = Math.min(await this.directoryRows.count(), limit);
        const entries = [];
        const seen = new Set();

        for (let i = 0; i < count; i++) {
            const row = this.directoryRows.nth(i);
            const name = await this.extractDisplayNameFromRow(row);
            if (!name || seen.has(name.toLowerCase())) {
                continue;
            }

            const statusCell = row
                .locator('[data-field="status"], [data-field="membershipStatus"]')
                .first();
            let rowStatus = '';
            if ((await statusCell.count()) > 0) {
                rowStatus = ((await statusCell.textContent()) || '').trim().toLowerCase();
            } else {
                const rowText = ((await row.textContent()) || '').toLowerCase();
                if (/\barchived\b/.test(rowText)) rowStatus = 'archived';
                else if (/\binactive\b/.test(rowText)) rowStatus = 'inactive';
                else if (/\bexpired\b/.test(rowText)) rowStatus = 'expired';
                else if (/\bsuspended\b/.test(rowText)) rowStatus = 'suspended';
                else if (/\bactive\b/.test(rowText)) rowStatus = 'active';
            }

            seen.add(name.toLowerCase());
            entries.push({ name, status: rowStatus || 'unknown' });
        }

        return entries;
    }

    /**
     * Reads member names and derived statuses from visible CRM rows.
     */
    async readVisibleMembersFromCRM(limit = 25) {
        return this.readVisibleDirectoryRows(limit);
    }

    /**
     * Collects member candidates from CRM filtered by all | active | inactive | expired | any.
     */
    async getMembersFromCRM(status = 'all', { limit = 25 } = {}) {
        const normalized = status.trim().toLowerCase();
        const order = normalized === 'any' ? VALID_MEMBER_STATUSES : [normalized];

        await this.openMembersCRM();

        for (const candidateStatus of order) {
            const { filterApplied } = await this.applyMemberStatusFilter(candidateStatus);
            const rows = await this.readVisibleDirectoryRows(limit);

            const filtered =
                !filterApplied && candidateStatus !== 'all'
                    ? rows.filter((m) => m.status.includes(candidateStatus))
                    : rows;

            if (filtered.length > 0) {
                return filtered.map((m) => ({
                    name: m.name,
                    status: m.status !== 'unknown' ? m.status : candidateStatus,
                }));
            }
        }

        return [];
    }

    /**
     * Collects staff candidates from CRM (/staff) filtered by all | active | inactive | archived | any.
     */
    async getStaffFromCRM(status = 'active', { limit = 25 } = {}) {
        const normalized = status.trim().toLowerCase();
        const order = normalized === 'any' ? ['active', 'all'] : [normalized];

        await this.openStaffCRM();

        for (const candidateStatus of order) {
            const { filterApplied } = await this.applyStaffStatusFilter(candidateStatus);
            const rows = await this.readVisibleDirectoryRows(limit);

            const filtered =
                !filterApplied && candidateStatus !== 'all'
                    ? rows.filter((s) => s.status.includes(candidateStatus))
                    : rows;

            if (filtered.length > 0) {
                return filtered.map((s) => ({
                    name: s.name,
                    status: s.status !== 'unknown' ? s.status : candidateStatus,
                }));
            }
        }

        return [];
    }

    async pickAnyMemberFromCRM(status = 'all', { strategy = 'first' } = {}) {
        const candidates = await this.getMembersFromCRM(status);
        if (candidates.length === 0) {
            throw new Error(`No members found in CRM for status filter "${status}".`);
        }

        if (strategy === 'random') {
            return candidates[Math.floor(Math.random() * candidates.length)];
        }
        return candidates[0];
    }

    async openAttendance() {
        await this.assertOnMainBranch();
        await this.page.goto(`${this.baseUrl}/attendance`);
        await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await this.assertOnMainBranch();
        await expect(this.manualPunchButton).toBeVisible({ timeout: 15000 });
    }

    async openManualPunchDialog() {
        await this.manualPunchButton.click();
        await expect(this.dialog).toBeVisible({ timeout: 10000 });
        return this.dialog;
    }

    async selectPunchType(dialog, type = 'member') {
        const normalized = type.trim().toLowerCase();
        const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);
        const labelRegex = new RegExp(`^${label}$`, 'i');

        // Current UI renders Member/Staff as a toggle button group named "Type"
        const typeButton = dialog
            .getByRole('group', { name: /type/i })
            .getByRole('button', { name: labelRegex })
            .or(dialog.getByRole('button', { name: labelRegex }))
            .first();

        if (await typeButton.isVisible({ timeout: 3000 }).catch(() => false)) {
            const pressed = await typeButton.getAttribute('aria-pressed');
            if (pressed !== 'true') {
                await typeButton.click();
                await expect(typeButton).toHaveAttribute('aria-pressed', 'true', { timeout: 5000 }).catch(() => {});
            }
            return;
        }

        if (normalized === 'member') {
            return;
        }

        // Fallback if a tenant renders a combobox dropdown instead of toggle buttons
        const typeDropdown = dialog
            .getByRole('combobox', { name: /type/i })
            .or(dialog.locator('div[role="combobox"]').first());
        await typeDropdown.click();

        const option = this.page
            .getByRole('option', { name: labelRegex })
            .or(this.page.locator('.MuiMenuItem-root').filter({ hasText: labelRegex }))
            .first();
        await expect(option).toBeVisible({ timeout: 5000 });
        await option.click();
    }

    /**
     * Selects a person in the Manual Punch dialog autocomplete.
     * When candidates are provided, tries each CRM member until a dropdown match is found.
     * When no candidates are provided (e.g., any staff), picks the first visible option.
     */
    async selectPersonInManualPunch(dialog, { type = 'member', candidates = [] } = {}) {
        await this.selectPunchType(dialog, type);

        const selectPersonInput = dialog.getByRole('combobox', { name: /select person/i });
        await expect(selectPersonInput).toBeVisible({ timeout: 10000 });

        const optionsLocator = this.page.locator('[role="option"], .MuiAutocomplete-option');

        for (const candidate of candidates) {
            const candidateName = typeof candidate === 'string' ? candidate : candidate.name;
            const candidateStatus = typeof candidate === 'string' ? 'unknown' : candidate.status;

            await selectPersonInput.click();
            await selectPersonInput.fill(candidateName);
            await this.page.waitForTimeout(800); // Allow autocomplete filtering/query

            const matchingOption = optionsLocator.filter({ hasText: candidateName }).first();
            if (await matchingOption.isVisible({ timeout: 2500 }).catch(() => false)) {
                const selectedText = ((await matchingOption.textContent()) || candidateName).trim();
                await matchingOption.click();
                return { name: candidateName, displayText: selectedText, status: candidateStatus };
            }

            await selectPersonInput.clear();
        }

        if (candidates.length > 0) {
            throw new Error(
                `None of the ${candidates.length} CRM ${type} candidate(s) appeared in the Manual Punch dropdown.`
            );
        }

        const openButton = dialog.getByRole('button', { name: 'Open', exact: true });
        if (await openButton.isVisible({ timeout: 1500 }).catch(() => false)) {
            await openButton.click();
        } else {
            await selectPersonInput.click();
        }
        await expect(optionsLocator.first()).toBeVisible({ timeout: 10000 });
        const selectedText = ((await optionsLocator.first().textContent()) || '').trim();
        const firstLine = selectedText.split(/[\n\r·•]/)[0] || selectedText;
        const name = firstLine.replace(/\s*\+?\d{6,}$/, '').trim() || selectedText;
        await optionsLocator.first().click();
        return { name, displayText: selectedText, status: type };
    }

    async fillManualPunchNotes(dialog, notes) {
        if (!notes) {
            return;
        }
        const notesInput = dialog
            .getByLabel(/notes/i)
            .or(dialog.getByPlaceholder(/notes/i))
            .or(dialog.locator('input[id*="notes"]'))
            .first();
        if (await notesInput.isVisible({ timeout: 1500 }).catch(() => false)) {
            await notesInput.fill(notes);
        }
    }

    async saveManualPunch(dialog) {
        const saveButton = dialog.getByRole('button', { name: 'Save', exact: true });
        await expect(saveButton).toBeEnabled({ timeout: 5000 });
        await saveButton.click();
        await expect(dialog).toBeHidden({ timeout: 10000 });
    }

    async closeManualPunchIfOpen() {
        const cancelButton = this.dialog.getByRole('button', { name: 'Cancel', exact: true });
        if (await cancelButton.isVisible().catch(() => false)) {
            await cancelButton.click();
            await expect(this.dialog).toBeHidden({ timeout: 5000 }).catch(() => {});
        }
    }

    async performManualPunch({ type = 'member', candidates = [], notes = '' } = {}) {
        const dialog = await this.openManualPunchDialog();
        const selected = await this.selectPersonInManualPunch(dialog, { type, candidates });
        await this.fillManualPunchNotes(dialog, notes);
        await this.saveManualPunch(dialog);
        return selected;
    }

    async openTracking() {
        await this.assertOnMainBranch();
        await this.page.goto(`${this.baseUrl}/tracking`);
        await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await this.assertOnMainBranch();
    }

    async openReports() {
        await this.assertOnMainBranch();
        await this.page.goto(`${this.baseUrl}/reports/attendance`);
        await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await this.assertOnMainBranch();
    }

    async openMemberSessions() {
        await this.assertOnMainBranch();
        await this.page.goto(`${this.baseUrl}/member-sessions`);
        await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await this.assertOnMainBranch();
    }

    /**
     * Checks the Redeem button state for the first member-session matching statusPattern.
     * Returns { found: false } if the tenant currently has no session in that state.
     */
    async verifySessionRedeemState(statusPattern, expectedState) {
        await this.openMemberSessions();

        const statusBadge = this.page.getByText(statusPattern).first();
        if (!(await statusBadge.isVisible({ timeout: 4000 }).catch(() => false))) {
            return { found: false };
        }

        const container = this.page
            .locator('tr, div.MuiCard-root, div.card')
            .filter({ hasText: statusPattern })
            .first();
        const redeemButton = container.getByRole('button', { name: /redeem/i });
        const isRedeemVisible = await redeemButton.isVisible().catch(() => false);

        if (expectedState === 'blocked') {
            if (isRedeemVisible) {
                await expect(redeemButton).toBeDisabled();
            } else {
                await expect(redeemButton).toBeHidden();
            }
        } else if (expectedState === 'enabled' && isRedeemVisible) {
            await expect(redeemButton).toBeEnabled();
        }

        return { found: true, redeemVisible: isRedeemVisible };
    }
}

module.exports = {
    AttendancePage,
    TARGET_BRANCH_NAME,
    VALID_MEMBER_STATUSES,
    VALID_STAFF_STATUSES,
    loadAttendanceEnv,
    resolveRequestedMemberStatus,
    resolveRequestedStaffStatus,
};
