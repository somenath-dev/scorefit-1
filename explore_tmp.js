const { chromium } = require('@playwright/test');

(async () => {
  console.log('Starting sidebar clicking exploration...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('Navigating to signin...');
    await page.goto('https://scorefit-dev.web.app/signin');
    await page.waitForTimeout(4000);

    console.log('Logging in...');
    await page.getByRole('textbox', { name: 'info@fitzo.com' }).fill('fitzoMaximum@gmail.com');
    await page.getByRole('textbox', { name: '******' }).fill('87654321');
    await page.getByRole('checkbox', { name: 'Keep me signed in' }).check();
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    console.log('Waiting for Dashboard...');
    await page.waitForTimeout(8000);

    // Expand sidebar divisions
    const expandButtons = [
      'Expand Sales', 'Expand Management', 'Expand Marketing',
      'Expand Training', 'Expand Products', 'Expand Reports', 'Expand Settings'
    ];

    for (const label of expandButtons) {
      const btn = page.getByRole('button', { name: label });
      if (await btn.isVisible()) {
        console.log(`Expanding section: ${label}`);
        await btn.click();
        await page.waitForTimeout(1000);
      }
    }

    // Now, get all buttons/links in the sidebar
    // We can target elements inside the sidebar drawer. Usually they have class MuiListItemButton-root or similar.
    const itemsToClick = await page.evaluate(() => {
      // Find all clickable sidebar items
      // We can look for MuiListItemButton-root or role="button" inside the sidebar container
      const sidebarItems = Array.from(document.querySelectorAll('.MuiListItemButton-root, [role="button"]'))
        .map((el, index) => ({
          index,
          text: el.innerText.trim().replace(/\n+/g, ' '),
          ariaLabel: el.getAttribute('aria-label'),
          tagName: el.tagName
        }))
        .filter(item => item.text && !item.text.includes('Ratul Sarkar') && !item.text.includes('Main Branch'));

      return sidebarItems;
    });

    console.log('Sidebar items found to test:', itemsToClick);

    // Click them one by one (re-navigating to dashboard if needed, or just clicking and checking URL)
    for (const item of itemsToClick) {
      console.log(`\nTesting click on sidebar item: "${item.text}" (ariaLabel: ${item.ariaLabel})`);

      // Go back to home to start fresh
      await page.goto('https://scorefit-dev.web.app/');
      await page.waitForTimeout(3000);

      // Re-expand everything since page reloads might collapse them
      for (const label of expandButtons) {
        const btn = page.getByRole('button', { name: label });
        if (await btn.isVisible()) {
          await btn.click();
          await page.waitForTimeout(500);
        }
      }

      // Find the element again and click it
      await page.evaluate((textVal) => {
        const elements = Array.from(document.querySelectorAll('.MuiListItemButton-root, [role="button"]'));
        const el = elements.find(e => e.innerText.trim().replace(/\n+/g, ' ') === textVal);
        if (el) {
          el.click();
          return true;
        }
        return false;
      }, item.text);

      await page.waitForTimeout(3000);
      console.log(`Resulting URL for "${item.text}":`, page.url());
    }

  } catch (error) {
    console.error('Error during sidebar clicks:', error);
  } finally {
    await browser.close();
    console.log('Sidebar clicking exploration finished.');
  }
})();
