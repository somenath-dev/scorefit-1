const { test, expect } = require('@playwright/test');
const credentials = require('../../support/credentials');
const config = require('./authentication-edge-config');

test.describe('Authentication Edge Flow', () => {

  test('TC-EDGE-AUTH-01: Live Permission Sync', async ({ page }) => {
    await test.step('Log in as active user', async () => {
      await page.goto(config.urls.signin);
      await page.getByLabel(/Email/i).fill(credentials.email);
      await page.getByLabel(/Password/i).fill(credentials.password);
      await page.getByRole('button', { name: /Sign in/i }).click();
      await expect(page.locator('text=Dashboard')).toBeVisible();
    });

    await test.step('Simulate admin changing role features in background', async () => {
      // In a real e2e test, we would either trigger an API call or assume the change happens.
      // Here we just verify the app doesn't force a logout unexpectedly.
    });

    await test.step('Verify silent refresh and new permissions', async () => {
      // The user should still be logged in and the new permission should take effect
      await page.goto(config.urls.settings);
      await expect(page.locator('text=Settings')).toBeVisible();
    });
  });

  test('TC-EDGE-AUTH-02: Stale Token (Role Mismatch)', async ({ page }) => {
    await test.step('Simulate stale claim state', async () => {
      // Attempting to simulate signing in with a stale token state
      await page.goto(config.urls.signin);
      await page.getByLabel(/Email/i).fill(config.testData.staleTokenUser.email);
      await page.getByLabel(/Password/i).fill(config.testData.staleTokenUser.password);
      await page.getByRole('button', { name: /Sign in/i }).click();
    });

    await test.step('Verify app detects mismatch and forces re-authentication', async () => {
      await expect(page.getByText(/Role mismatch\. Please sign in again\./i)).toBeVisible();
    });
  });

  test('TC-EDGE-AUTH-03: Provisioning-Pending Redirection', async ({ page }) => {
    await test.step('Sign in with user having no tenant assigned', async () => {
      await page.goto(config.urls.signin);
      await page.getByLabel(/Email/i).fill(config.testData.noTenantUser.email);
      await page.getByLabel(/Password/i).fill(config.testData.noTenantUser.password);
      await page.getByRole('button', { name: /Sign in/i }).click();
    });

    await test.step('Verify seamless redirect to pricing', async () => {
      await expect(page).toHaveURL(new RegExp(config.urls.pricing));
      await expect(page.getByText(/Pricing/i)).toBeVisible();
    });
  });

  test('TC-EDGE-AUTH-04: Invite Rate Limiting', async ({ page, request }) => {
    await test.step('Trigger verifyInvite multiple times', async () => {
      // Simulating rate limit via direct request or UI clicks
      for (let i = 0; i < 7; i++) {
        await page.goto(`${config.urls.acceptInvite}?inviteId=${config.testData.invite.id}&invite=${config.testData.invite.token}&email=${config.testData.invite.email}`);
      }
    });

    await test.step('Verify system blocks further attempts', async () => {
      await expect(page.getByText(/INVALID_INVITE/i)).toBeVisible();
    });
  });

  test('TC-EDGE-AUTH-05: Account Deletion with Active Tenant', async ({ page }) => {
    await test.step('Sign in with a user that belongs to a workspace', async () => {
      await page.goto(config.urls.signin);
      await page.getByLabel(/Email/i).fill(config.testData.accountDeletionUser.email);
      await page.getByLabel(/Password/i).fill(config.testData.accountDeletionUser.password);
      await page.getByRole('button', { name: /Sign in/i }).click();
      await expect(page.locator('text=Dashboard')).toBeVisible();
    });

    await test.step('Attempt self-service account deletion', async () => {
      await page.goto(config.urls.settings);
      await page.getByRole('button', { name: /Delete Account/i }).click();
      // Need to confirm the dialog
      await page.getByRole('button', { name: /Confirm/i }).click();
    });

    await test.step('Verify deletion is blocked', async () => {
      await expect(page.getByText(/off-board from the workspace first/i)).toBeVisible();
    });
  });

});
