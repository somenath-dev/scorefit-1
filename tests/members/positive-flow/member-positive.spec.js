const { test, expect } = require('@playwright/test');
const {
  MembersPage,
  loadMembersEnv,
  createUniqueMember,
} = require('../members.page');

const { baseUrl, email, password } = loadMembersEnv();

test.describe('Member Page Positive E2E Flows', () => {
  let membersPage;

  test.beforeEach(async ({ page }) => {
    test.setTimeout(90000);
    membersPage = new MembersPage(page, baseUrl);
    await membersPage.signIn(email, password);
  });

  test('TC-POS-MEMBER-01: Create and Verify Member', async () => {
    const member = createUniqueMember();

    await test.step('Open Members CRM and Create Member dialog', async () => {
      await membersPage.openMembers();
      await membersPage.openAddMemberDialog();
    });

    await test.step(`Fill unique member details for "${member.name}"`, async () => {
      await membersPage.fillMemberForm(member);
    });

    await test.step('Submit form and click Not Now on Start a Sale? dialog', async () => {
      await membersPage.submitCreateMember();
      await membersPage.dismissStartSaleModalIfVisible();
    });

    await test.step('Search for the newly created member and verify row', async () => {
      await membersPage.searchMember(member.name);
      const memberRow = membersPage.memberRows.filter({ hasText: member.name }).first();
      await expect(memberRow).toBeVisible({ timeout: 30000 });
      await expect(memberRow).toContainText(member.phone);
    });
  });

  test('TC-POS-MEMBER-02: Search and Filter Member List', async () => {
    let searchName = '';

    await test.step('Filter directory by Inactive members', async () => {
      await membersPage.openMembers();
      await membersPage.filterByStatus('inactive');
      test.skip(
        (await membersPage.memberRows.count()) === 0,
        'No inactive members available in this tenant.'
      );
      searchName = await membersPage.getRowMemberName(membersPage.memberRows.first());
      test.skip(!searchName, 'Unable to read member name from first inactive row.');
    });

    await test.step(`Search for "${searchName}" and verify it remains visible`, async () => {
      await membersPage.searchMember(searchName);
      const memberRow = membersPage.memberRows.filter({ hasText: searchName }).first();
      await expect(memberRow).toBeVisible({ timeout: 15000 });
    });
  });

  test('TC-POS-MEMBER-03: View Member Profile Details', async ({ page }) => {
    let opened;

    await test.step('Open Members CRM and click the first member row', async () => {
      await membersPage.openMembers();
      opened = await membersPage.openFirstMemberRow('all');
      test.skip(!opened.found, 'No members available in this tenant.');
    });

    await test.step(`Verify profile view displays "${opened.name}"`, async () => {
      await expect(page.getByText(opened.name).first()).toBeVisible({ timeout: 15000 });
    });
  });
});
