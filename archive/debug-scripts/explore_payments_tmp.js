const { chromium } = require('@playwright/test');

(async () => {
  console.log('Starting Payments page exploration...');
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

    console.log('Navigating to Payments page...');
    await page.goto('https://scorefit-dev.web.app/payments');
    await page.waitForTimeout(5000);

    console.log('Current URL:', page.url());

    // Extract text content of the page
    const pageText = await page.evaluate(() => document.body.innerText);
    console.log('\n--- PAGE TEXT CONTENT ---');
    console.log(pageText.slice(0, 3000));
    console.log('-------------------------\n');

    // Extract elements structure
    const elements = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button')).map(b => ({
        text: b.innerText.trim(),
        role: b.getAttribute('role'),
        ariaLabel: b.getAttribute('aria-label')
      }));
      const inputs = Array.from(document.querySelectorAll('input')).map(i => ({
        placeholder: i.getAttribute('placeholder'),
        type: i.getAttribute('type'),
        name: i.getAttribute('name'),
        value: i.getAttribute('value')
      }));
      const tableHeaders = Array.from(document.querySelectorAll('th')).map(th => th.innerText.trim());
      const firstRowCells = Array.from(document.querySelectorAll('tbody tr:first-child td')).map(td => td.innerText.trim());
      return { buttons, inputs, tableHeaders, firstRowCells };
    });

    console.log('Buttons on page:', elements.buttons);
    console.log('Inputs on page:', elements.inputs);
    console.log('Table Headers:', elements.tableHeaders);
    console.log('First Row Cells:', elements.firstRowCells);

  } catch (error) {
    console.error('Error during payments page exploration:', error);
  } finally {
    await browser.close();
    console.log('Exploration finished.');
  }
})();
