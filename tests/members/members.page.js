const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dotenv = require('dotenv');
const { expect } = require('@playwright/test');

const VALID_MEMBER_FILTERS = ['all', 'active', 'inactive', 'expired'];

/**
 * Loads ScoreFit credentials and baseUrl strictly from the root .env.example file.
 * Uses dotenv.parse() so placeholder JIRA_* values never overwrite process.env from .env.
 */
function loadMembersEnv() {
  const envExamplePath = path.resolve(__dirname, '../../.env.example');
  if (!fs.existsSync(envExamplePath)) {
    throw new Error(`Missing env file: ${envExamplePath}`);
  }

  const exampleEnv = dotenv.parse(fs.readFileSync(envExamplePath, 'utf8'));
  const baseUrl = (exampleEnv.BASE_URL || 'https://scorefit-dev.web.app').replace(/\/+$/, '');
  const email = exampleEnv.SCOREFIT_EMAIL;
  const password = exampleEnv.SCOREFIT_PASSWORD;

  if (!email || !password) {
    throw new Error(`Missing SCOREFIT_EMAIL or SCOREFIT_PASSWORD in ${envExamplePath}.`);
  }

  return { baseUrl, email, password, envExamplePath };
}

const INDIAN_MALE_FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Rohan', 'Karthik', 'Siddharth', 'Nikhil',
  'Vikram', 'Rahul', 'Amit', 'Suresh', 'Deepak', 'Varun', 'Gaurav', 'Manish',
  'Pranav', 'Harsh', 'Kunal', 'Akash',
];
const INDIAN_FEMALE_FIRST_NAMES = [
  'Ananya', 'Priya', 'Sneha', 'Kavya', 'Meera', 'Pooja', 'Riya', 'Diya',
  'Neha', 'Tanvi', 'Ishita', 'Shreya', 'Nandini', 'Aditi', 'Swati',
];
const INDIAN_MALE_MIDDLE_NAMES = [
  'Kumar', 'Prakash', 'Mohan', 'Raj', 'Dev', 'Nath', 'Chandra', 'Sekhar',
  'Narayan', 'Prasad', 'Kishore', 'Ranjan', 'Shankar', 'Anand', 'Sagar', 'Kiran',
];
const INDIAN_FEMALE_MIDDLE_NAMES = [
  'Kumari', 'Devi', 'Rani', 'Bala', 'Lata', 'Kiran', 'Jyoti', 'Priya',
];
const INDIAN_LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Gupta', 'Singh', 'Reddy', 'Nair', 'Iyer',
  'Rao', 'Desai', 'Mehta', 'Joshi', 'Kulkarni', 'Banerjee', 'Chatterjee',
  'Das', 'Bose', 'Mishra', 'Pandey', 'Tiwari', 'Malhotra', 'Kapoor',
  'Bhat', 'Shetty', 'Chauhan',
];

function pickRandom(list) {
  return list[crypto.randomInt(0, list.length)];
}

/**
 * Generates unique member data with an alphabetic-only Indian full name (letters and spaces only).
 * Only required fields (name, phone, gender) are included by default.
 */
function createUniqueMember(overrides = {}) {
  const gender = overrides.gender || 'Male';
  const isFemale = String(gender).toLowerCase() === 'female';
  const firstName = pickRandom(isFemale ? INDIAN_FEMALE_FIRST_NAMES : INDIAN_MALE_FIRST_NAMES);
  const middleName = pickRandom(isFemale ? INDIAN_FEMALE_MIDDLE_NAMES : INDIAN_MALE_MIDDLE_NAMES);
  const lastName = pickRandom(INDIAN_LAST_NAMES);
  const fullName = `${firstName} ${middleName} ${lastName}`;

  const phone = `99${String(crypto.randomInt(10000000, 99999999))}`; // 10-digit Indian mobile number

  return {
    name: fullName,
    phone,
    gender,
    ...overrides,
  };
}

/**
 * Page Object Model for /members, Create Member dialog, Member profile, and /settings.
 * Locators verified against live https://scorefit-dev.web.app DOM.
 */
class MembersPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} baseUrl
   */
  constructor(page, baseUrl) {
    this.page = page;
    this.baseUrl = baseUrl.replace(/\/+$/, '');

    // Auth (/signin)
    this.signInEmailInput = page
      .locator('input[name="email"], input[placeholder*="name@example.com"], input[placeholder*="info@fitzo.com"]')
      .first();
    this.signInPasswordInput = page.locator('input[name="password"], input[type="password"]').first();
    this.keepSignedInCheckbox = page.locator('input[type="checkbox"]').first();
    this.signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    this.progressbar = page.getByRole('progressbar');

    // Directory (/members)
    this.addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
    this.searchBox = page.getByPlaceholder('Search member...');
    this.memberRows = page.locator('.MuiDataGrid-row');
    this.emptyState = page.getByText(/no rows|no members|no results/i).first();

    // Create Member dialog ([role="dialog"])
    this.dialog = page.getByRole('dialog');
    this.nameInput = this.dialog.locator('input[name="name"]');
    this.phoneInput = this.dialog.locator('input[name="phone"]');
    this.joinDateInput = this.dialog.getByLabel('Join Date');
    this.emailInput = this.dialog.locator('input[name="email"]');
    this.tagsInput = this.dialog.getByLabel('Tags');
    this.dobInput = this.dialog.getByLabel('Date of Birth');
    //this.professionInput = this.dialog.locator('input[name="profession"]');
    //this.heightInput = this.dialog.getByLabel('Height');
    //this.weightInput = this.dialog.locator('input[name="weightKg"]');
    //this.addressInput = this.dialog.locator('textarea[name="address"]');
    //this.address2Input = this.dialog.locator('textarea[name="address2"]');
    //this.cityInput = this.dialog.locator('input[name="city"]');
    /*this.stateCombobox = this.dialog.getByRole('combobox', { name: /state/i });
    this.guardianNameInput = this.dialog.locator('input[name="guardianName"]');
    this.guardianPhoneInput = this.dialog.locator('input[name="guardianPhone"]');
    this.emergencyContactInput = this.dialog.locator('input[name="emergencyContact"]');
    this.notesInput = this.dialog.locator('textarea[name="notes"]');*/

    this.createMemberButton = this.dialog.getByRole('button', { name: 'Create Member', exact: true });
    this.cancelButton = this.dialog.getByRole('button', { name: 'Cancel', exact: true });
    this.closeButton = this.dialog.getByRole('button', { name: 'close', exact: true });
    this.dialogErrors = this.dialog.locator('.MuiFormHelperText-root.Mui-error, [role="alert"]');

    // Post-create "Start a Sale?" dialog
    this.startSaleDialog = page.getByRole('dialog', { name: /start a sale/i });
    this.notNowButton = this.startSaleDialog
      .getByRole('button', { name: 'Not Now', exact: true })
      .or(page.getByRole('button', { name: 'Not Now', exact: true }))
      .first();
  }

  statusFilterRadio(status) {
    const normalized = status.trim().toLowerCase();
    if (!VALID_MEMBER_FILTERS.includes(normalized)) {
      throw new Error(
        `Invalid member filter "${status}". Expected one of: ${VALID_MEMBER_FILTERS.join(', ')}.`
      );
    }
    const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);
    // Exact role="radio" with anchored regex avoids clicking the top-bar "Basic [Active]" billing pill.
    return this.page.getByRole('radio', { name: new RegExp(`^${label}(\\s+\\d+)?$`, 'i') }).first();
  }

  genderButton(gender) {
    const normalized = gender.trim();
    return this.dialog.getByRole('button', { name: new RegExp(`^Gender\\s+${normalized}$`, 'i') });
  }

  countryButton(country) {
    const normalized = country.trim();
    return this.dialog.getByRole('button', { name: new RegExp(`^Country\\s+${normalized}$`, 'i') });
  }

  async signIn(email, password) {
    await this.page.goto(`${this.baseUrl}/members`, { waitUntil: 'domcontentloaded' });
    await this.progressbar.waitFor({ state: 'hidden', timeout: 8000 }).catch(() => { });

    const needsSignIn =
      this.page.url().includes('/signin') ||
      (await this.signInButton.isVisible().catch(() => false));

    if (!needsSignIn) {
      return;
    }

    await this.signInEmailInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.signInEmailInput.fill(email);
    await this.signInPasswordInput.fill(password);

    if ((await this.keepSignedInCheckbox.count()) > 0) {
      await this.keepSignedInCheckbox.check({ force: true }).catch(() => { });
    }

    await this.signInButton.click();
    await this.page.waitForURL('**/members', { timeout: 25000 }).catch(async () => {
      await this.page.waitForFunction(() => !window.location.href.includes('signin'), {
        timeout: 15000,
      });
    });
  }

  async waitForDirectoryLoaded() {
    await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => { });
    await Promise.race([
      this.memberRows.first().waitFor({ state: 'visible', timeout: 15000 }),
      this.emptyState.waitFor({ state: 'visible', timeout: 15000 }),
    ]).catch(() => { });
  }

  async openMembers() {
    await this.page.goto(`${this.baseUrl}/members`, { waitUntil: 'domcontentloaded' });
    await this.waitForDirectoryLoaded();
    await expect(this.addMemberButton).toBeVisible({ timeout: 15000 });
  }

  async filterByStatus(status = 'all') {
    const radio = this.statusFilterRadio(status);
    await expect(radio).toBeVisible({ timeout: 10000 });
    await radio.click();
    await this.page.waitForTimeout(800); // Allow DataGrid query to re-filter
    await this.waitForDirectoryLoaded();
  }

  async getRowMemberName(row) {
    const nameParagraph = row.locator('[data-field="photoURL"] p, [role="gridcell"] p').first();
    if ((await nameParagraph.count()) > 0) {
      return ((await nameParagraph.textContent()) || '').trim();
    }
    const raw = ((await row.locator('[role="gridcell"]').first().textContent()) || '').trim();
    return raw.split(/[\n\r·•]/)[0].replace(/\s*\+?\d{6,}$/, '').trim();
  }

  async openFirstMemberRow(status = 'all') {
    if (status !== 'all') {
      await this.filterByStatus(status);
    }
    if ((await this.memberRows.count()) === 0) {
      return { found: false, name: '' };
    }
    const row = this.memberRows.first();
    await expect(row).toBeVisible({ timeout: 10000 });
    const name = await this.getRowMemberName(row);
    await row.click();
    await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => { });
    return { found: true, name };
  }

  async searchMember(query) {
    await expect(this.searchBox).toBeVisible({ timeout: 15000 });
    await this.searchBox.clear();
    await this.searchBox.fill(query);
    await this.page.waitForTimeout(1200); // Allow search debounce
    await this.waitForDirectoryLoaded();
  }

  async openAddMemberDialog() {
    await expect(this.addMemberButton).toBeVisible({ timeout: 15000 });
    await this.addMemberButton.click();
    await expect(this.dialog).toBeVisible({ timeout: 10000 });
    await expect(this.nameInput).toBeVisible({ timeout: 10000 });
  }

  async fillMemberForm(data = {}) {
    if (data.name !== undefined) {
      await this.nameInput.fill(data.name);
    }
    if (data.phone !== undefined) {
      await this.phoneInput.fill(data.phone);
    }
    if (data.gender) {
      const btn = this.genderButton(data.gender);
      await expect(btn).toBeVisible({ timeout: 5000 });
      await btn.click();
    }
    // Only filled when explicitly passed (e.g., TC-NEG-MEM-04 invalid email test)
    if (data.email !== undefined) {
      await this.emailInput.fill(data.email);
    }
  }

  async submitCreateMember() {
    await expect(this.createMemberButton).toBeVisible({ timeout: 5000 });
    await this.createMemberButton.click();
  }

  async dismissStartSaleModalIfVisible(timeout = 15000) {
    // After Create Member closes, a second [role="dialog"] ("Start a Sale?") appears immediately.
    await expect(this.createMemberButton).toBeHidden({ timeout: 20000 });
    const salePromptShown = await this.notNowButton
      .waitFor({ state: 'visible', timeout })
      .then(() => true)
      .catch(() => false);
    if (salePromptShown) {
      await this.notNowButton.click();
      await expect(this.startSaleDialog).toBeHidden({ timeout: 10000 });
    }
    await expect(this.dialog).toBeHidden({ timeout: 10000 });
  }

  async closeDialog() {
    if (await this.cancelButton.isVisible().catch(() => false)) {
      await this.cancelButton.click();
      await expect(this.dialog).toBeHidden({ timeout: 5000 }).catch(() => { });
    }
  }

  async openSettings() {
    await this.page.goto(`${this.baseUrl}/settings`, { waitUntil: 'domcontentloaded' });
    await this.progressbar.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => { });
  }
}

module.exports = {
  MembersPage,
  VALID_MEMBER_FILTERS,
  loadMembersEnv,
  createUniqueMember,
};
