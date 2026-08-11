import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup('authenticate user', async ({ page }) => {
    // 1. Navigate to the members/dashboard page to trigger authentication redirect
    await page.goto('https://scorefit-dev.web.app/members');
    
    // Wait for the sign in button or page load
    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    await signInButton.waitFor({ state: 'visible', timeout: 15000 });
    
    // 2. Perform Sign-in
    await page.getByRole('textbox', { name: 'info@fitzo.com' }).fill('som.live2023@gmail.com');
    await page.getByRole('textbox', { name: '******' }).fill('87654321');
    await page.getByRole('checkbox', { name: 'Keep me signed in' }).check();
    await signInButton.click();
    
    // Wait for URL to reach /members
    await page.waitForURL('**/members', { timeout: 15000 });
    
    // 3. Save storage state to share authentication session
    await page.context().storageState({ path: authFile });
});
