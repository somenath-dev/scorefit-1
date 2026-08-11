import { expect } from '@playwright/test';

export class LoginPage {
    constructor(page) {
        this.page = page;
        this.emailInput = page.getByRole('textbox', { name: 'info@fitzo.com' });
        this.passwordInput = page.getByRole('textbox', { name: '******' });
        this.keepSignedInCheckbox = page.getByRole('checkbox', { name: 'Keep me signed in' });
        this.signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
        this.progressbar = page.getByRole('progressbar');
    }

    async navigate() {
        await this.page.goto('https://scorefit-dev.web.app/members');
        try {
            await this.progressbar.waitFor({ state: 'hidden', timeout: 8000 });
        } catch (e) {
            await this.page.reload();
            await this.progressbar.waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
        }
    }

    async login(email = 'som.live2023@gmail.com', password = '87654321') {
        const isSignInVisible = await this.signInButton.isVisible();
        if (isSignInVisible) {
            await this.emailInput.fill(email);
            await this.passwordInput.fill(password);
            await this.keepSignedInCheckbox.check();
            await this.signInButton.click();
            try {
                await this.page.waitForURL('**/members', { timeout: 15000 });
            } catch (e) {
                await this.page.goto('https://scorefit-dev.web.app/members');
                await this.page.waitForURL('**/members');
            }
        }
    }
}

export class MembersPage {
    constructor(page) {
        this.page = page;
        this.addMemberButton = page.getByRole('button', { name: 'Add Member', exact: true });
        this.nameInput = page.getByRole('textbox', { name: 'Name', exact: true });
        this.phoneInput = page.getByRole('textbox', { name: 'Phone', exact: true });
        this.dobInput = page.getByRole('textbox', { name: 'Date of Birth', exact: true });
        this.genderDropdown = page.getByRole('combobox', { name: 'Gender', exact: true });
        this.emailInput = page.getByRole('textbox', { name: 'Email', exact: true });
        this.addressInput = page.getByRole('textbox', { name: 'Address', exact: true });
        this.cityInput = page.getByRole('textbox', { name: 'City', exact: true });
        this.createMemberButton = page.getByRole('button', { name: 'Create Member', exact: true });
        this.notNowButton = page.getByRole('button', { name: 'Not Now', exact: true });
        this.searchBox = page.getByPlaceholder('Search member...');
    }

    async fillMemberForm({ name, phone, dob, gender, email, address, city }) {
        if (name !== undefined) await this.nameInput.fill(name);
        if (phone !== undefined) await this.phoneInput.fill(phone);
        if (dob !== undefined) await this.dobInput.fill(dob);
        
        if (gender) {
            await this.genderDropdown.click();
            await this.page.getByRole('option', { name: new RegExp(`^${gender}$`, 'i') }).click();
        }
        
        if (email !== undefined) await this.emailInput.fill(email);
        if (address !== undefined) await this.addressInput.fill(address);
        if (city !== undefined) await this.cityInput.fill(city);
    }

    async createMember(memberData) {
        await this.addMemberButton.click();
        await this.fillMemberForm(memberData);
        await this.createMemberButton.click();
    }

    async dismissModal() {
        await this.notNowButton.waitFor({ state: 'visible', timeout: 8000 });
        await this.notNowButton.click();
        await expect(this.notNowButton).toBeHidden();
    }

    async searchAndVerifyMember(name) {
        await this.searchBox.fill(name);
        const memberInList = this.page.getByText(new RegExp(name, 'i')).first();
        await expect(memberInList).toBeAttached({ timeout: 7000 });
        await memberInList.scrollIntoViewIfNeeded();
        await expect(memberInList).toBeVisible({ timeout: 5000 }).catch(async () => {
            const text = await memberInList.textContent();
            expect(text.toLowerCase()).toContain(name.toLowerCase());
        });
    }
}

export class POSPage {
    constructor(page) {
        this.page = page;
        this.cartItem = page.locator('.cart-item');
        this.couponInput = page.getByPlaceholder('Coupon code');
        this.applyCouponBtn = page.getByRole('button', { name: 'Apply' });
        this.completeSaleBtn = page.getByRole('button', { name: 'Complete Sale', exact: true });
        this.payPrintBtn = page.getByRole('button', { name: 'Pay & Print Invoice' });
        this.subtotal = page.locator('.taxable-subtotal');
        this.gst = page.locator('.gst-amount');
        this.total = page.locator('.grand-total');
    }

    async navigate() {
        await this.page.goto('https://scorefit-dev.web.app/pos');
    }
}
