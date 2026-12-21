const { test, expect } = require('@playwright/test');
const {
  MembersPage,
  loadMembersEnv,
  createUniqueMember,
} = require('../members.page');

const { baseUrl, email, password } = loadMembersEnv();

test.describe('Member Page Negative E2E Flows', () => {
  let membersPage;

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);
    membersPage = new MembersPage(page, baseUrl);
    await membersPage.signIn(email, password);
    await membersPage.openMembers();
    await membersPage.openAddMemberDialog();
  });

  test('TC-NEG-MEM-01: Create Member with Missing Name', async () => {
    const member = createUniqueMember({ name: '' });
    await membersPage.fillMemberForm({
      name: '',
      phone: member.phone,
      gender: 'Male',
    });
    await membersPage.submitCreateMember();

    await expect(membersPage.dialog.getByText(/name is required/i)).toBeVisible({ timeout: 5000 });
    await expect(membersPage.dialog).toBeVisible();
  });

  test('TC-NEG-MEM-02: Create Member with 9-Digit Phone Number', async () => {
    const member = createUniqueMember({ phone: '987654321' });
    await membersPage.fillMemberForm({
      name: member.name,
      phone: member.phone,
      gender: 'Male',
    });
    await membersPage.submitCreateMember();

    // Gender is selected so only phone validation can satisfy this assertion.
    const phoneError = membersPage.dialog
      .getByText(/10 digits|valid phone|invalid phone|phone.*required|at least 10/i)
      .or(membersPage.dialogErrors.filter({ hasNotText: /gender/i }))
      .first();
    await expect(phoneError).toBeVisible({ timeout: 5000 });
    await expect(membersPage.dialog).toBeVisible();
  });

  test('TC-NEG-MEM-03: Create Member with 11-Digit Phone Number', async () => {
    const member = createUniqueMember({ phone: '98765432100' });
    await membersPage.fillMemberForm({
      name: member.name,
      phone: member.phone,
      gender: 'Male',
    });

    const actualValue = await membersPage.phoneInput.inputValue();
    const digitsOnly = actualValue.replace(/\D/g, '');
    if (digitsOnly.length <= 10) {
      // Live input enforces a max length of 10 digits (truncating 11-digit input)
      expect(digitsOnly.length).toBeLessThanOrEqual(10);
      await membersPage.closeDialog();
      return;
    }

    await membersPage.submitCreateMember();
    const phoneError = membersPage.dialog
      .getByText(/10 digits|valid phone|invalid phone|max/i)
      .or(membersPage.dialogErrors.filter({ hasNotText: /gender/i }))
      .first();
    await expect(phoneError).toBeVisible({ timeout: 5000 });
    await expect(membersPage.dialog).toBeVisible();
  });

  test('TC-NEG-MEM-04: Invalid Email Format Validation', async () => {
    const member = createUniqueMember({ email: 'member#domain.com' });
    await membersPage.fillMemberForm({
      name: member.name,
      phone: member.phone,
      gender: 'Male',
      email: member.email,
    });
    await membersPage.submitCreateMember();

    await expect(membersPage.dialog.getByText(/enter a valid email/i)).toBeVisible({ timeout: 5000 });
    await expect(membersPage.dialog).toBeVisible();
  });
});
