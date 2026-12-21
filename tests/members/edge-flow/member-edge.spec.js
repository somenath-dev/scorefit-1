const { test, expect } = require('@playwright/test');
const { MembersPage, loadMembersEnv } = require('../members.page');

const { baseUrl, email, password } = loadMembersEnv();

test.describe('Member Page Edge E2E Flows', () => {
  let membersPage;

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);
    membersPage = new MembersPage(page, baseUrl);
    await membersPage.signIn(email, password);
  });

  test('TC-EDGE-MEM-01: Session-Only Access Without Membership (Flag Off)', async ({ page }) => {
    await test.step('Ensure strict access toggle is OFF in settings if present', async () => {
      await membersPage.openSettings();
      const toggle = page
        .locator('input[type="checkbox"][name="accessRequiresMembership"], .access-membership-toggle')
        .first();
      if (await toggle.isVisible({ timeout: 3000 }).catch(() => false)) {
        if (await toggle.isChecked()) {
          await toggle.uncheck({ force: true });
          await page.getByRole('button', { name: 'Save', exact: true }).click();
        }
      }
    });

    await test.step('Open an inactive member profile and add a PT session pack', async () => {
      await membersPage.openMembers();
      const opened = await membersPage.openFirstMemberRow('inactive');
      test.skip(!opened.found, 'No inactive member available in this tenant.');

      const addSessionBtn = page
        .getByRole('button', { name: 'Add Session' })
        .or(page.getByText('Add PT Pack'))
        .first();
      test.skip(
        !(await addSessionBtn.isVisible({ timeout: 4000 }).catch(() => false)),
        'Add Session / Add PT Pack action not visible on this member profile.'
      );
      await addSessionBtn.click();
      await page.getByRole('button', { name: 'Save' }).click();
    });

    await test.step('Verify member status recomputes to active', async () => {
      const statusBadge = page.locator('.MuiChip-root').filter({ hasText: /^active$/i }).first();
      await expect(statusBadge).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-EDGE-MEM-02: Session-Only Access with Strict Policy (Flag On)', async ({ page }) => {
    await test.step('Ensure strict access toggle is ON in settings if present', async () => {
      await membersPage.openSettings();
      const toggle = page
        .locator('input[type="checkbox"][name="accessRequiresMembership"], .access-membership-toggle')
        .first();
      test.skip(
        !(await toggle.isVisible({ timeout: 3000 }).catch(() => false)),
        'accessRequiresMembership toggle not visible in /settings for this tenant.'
      );
      if (!(await toggle.isChecked())) {
        await toggle.check({ force: true });
        await page.getByRole('button', { name: 'Save', exact: true }).click();
      }
    });

    await test.step('Open an inactive member profile and add a PT session pack', async () => {
      await membersPage.openMembers();
      const opened = await membersPage.openFirstMemberRow('inactive');
      test.skip(!opened.found, 'No inactive member available in this tenant.');

      const addSessionBtn = page
        .getByRole('button', { name: 'Add Session' })
        .or(page.getByText('Add PT Pack'))
        .first();
      test.skip(
        !(await addSessionBtn.isVisible({ timeout: 4000 }).catch(() => false)),
        'Add Session / Add PT Pack action not visible on this member profile.'
      );
      await addSessionBtn.click();
      await page.getByRole('button', { name: 'Save' }).click();
    });

    await test.step('Verify member status remains inactive', async () => {
      const statusBadge = page.locator('.MuiChip-root').filter({ hasText: /^inactive$/i }).first();
      await expect(statusBadge).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-EDGE-MEM-03: Suspended Status Override Priority', async ({ page }) => {
    await test.step('Open first member and suspend if action is available', async () => {
      await membersPage.openMembers();
      const opened = await membersPage.openFirstMemberRow('all');
      test.skip(!opened.found, 'No members available in this tenant.');

      const suspendBtn = page.getByRole('button', { name: 'Suspend' }).first();
      test.skip(
        !(await suspendBtn.isVisible({ timeout: 4000 }).catch(() => false)),
        'Suspend button not visible on this member profile.'
      );
      await suspendBtn.click();
      const confirmSuspend = page
        .getByRole('button', { name: 'Confirm' })
        .or(page.getByText('Yes, Suspend'));
      await confirmSuspend.first().click();
    });

    await test.step('Add subscription and verify status remains suspended', async () => {
      const addSubBtn = page.getByRole('button', { name: 'Add Subscription' }).first();
      test.skip(
        !(await addSubBtn.isVisible({ timeout: 4000 }).catch(() => false)),
        'Add Subscription button not visible on this member profile.'
      );
      await addSubBtn.click();
      await page.getByRole('button', { name: 'Save' }).click();

      const statusBadge = page.locator('.MuiChip-root').filter({ hasText: /^suspended$/i }).first();
      await expect(statusBadge).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-EDGE-MEM-04: Paused Sessions Ignored when Active Subs Exist', async ({ page }) => {
    await test.step('Open an active member profile', async () => {
      await membersPage.openMembers();
      const opened = await membersPage.openFirstMemberRow('active');
      test.skip(!opened.found, 'No active member available in this tenant.');
    });

    await test.step('Pause member session only', async () => {
      const pauseBtn = page.getByRole('button', { name: 'Pause' }).or(page.getByText('Freeze')).first();
      test.skip(
        !(await pauseBtn.isVisible({ timeout: 4000 }).catch(() => false)),
        'Pause / Freeze button not visible on this member profile.'
      );
      await pauseBtn.click();

      const subCheckbox = page.locator('input[type="checkbox"][name="subscription"]').first();
      if (await subCheckbox.isVisible().catch(() => false)) {
        await subCheckbox.uncheck({ force: true });
      }

      await page.getByRole('button', { name: 'Confirm Pause' }).or(page.getByText('Confirm')).first().click();
    });

    await test.step('Verify member status remains active', async () => {
      const statusBadge = page.locator('.MuiChip-root').filter({ hasText: /^active$/i }).first();
      await expect(statusBadge).toBeVisible({ timeout: 10000 });
    });
  });

  test('TC-EDGE-MEM-05: Inactivity Nudge Guard for New Members', async () => {
    await membersPage.openMembers();
    test.skip(true, 'Inactivity nudge cron guard requires backend/clock control beyond UI-only E2E.');
  });

  test('TC-EDGE-MEM-06: Idempotent Member-App Re-Link', async ({ page }) => {
    await membersPage.openMembers();
    const opened = await membersPage.openFirstMemberRow('all');
    test.skip(!opened.found, 'No members available in this tenant.');

    const linkBtn = page.getByRole('button', { name: 'Link App' }).first();
    test.skip(
      !(await linkBtn.isVisible({ timeout: 4000 }).catch(() => false)),
      'Link App button not visible on this member profile.'
    );
    await linkBtn.click();
    await page.getByRole('button', { name: 'Confirm' }).click();

    const errorToast = page.locator('.MuiAlert-standardError').first();
    await expect(errorToast).toBeHidden({ timeout: 5000 });
  });
});
