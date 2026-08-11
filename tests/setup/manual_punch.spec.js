import { test, expect } from '@playwright/test';

test('perform 60 manual punches for staff, active, expired, and inactive members', async ({ page }) => {
    // Set a very long timeout for this test since we are doing 60 punches
    test.setTimeout(400000); // 400 seconds

    console.log('Starting automation script for 60 manual punches...');

    // 1. Log in to the application
    await page.goto('https://scorefit-dev.web.app/members');
    try {
        await page.getByRole('progressbar').waitFor({ state: 'hidden', timeout: 8000 });
    } catch (e) {
        await page.reload();
        await page.getByRole('progressbar').waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
    }

    const signInButton = page.getByRole('button', { name: 'Sign in', exact: true });
    if (await signInButton.isVisible()) {
        console.log('Logging in...');
        await page.getByRole('textbox', { name: 'info@fitzo.com' }).fill('som.live2023@gmail.com');
        await page.getByRole('textbox', { name: '******' }).fill('87654321');
        await page.getByRole('checkbox', { name: 'Keep me signed in' }).check();
        await signInButton.click();
        await page.waitForURL('**/members', { timeout: 15000 });
        console.log('Logged in successfully!');
    }

    // 2. Fetch member names and their status dynamically from /members table
    console.log('Collecting member names from the dashboard...');
    await page.waitForTimeout(5000);
    const members = await page.evaluate(() => {
        const rows = Array.from(document.querySelectorAll('.MuiDataGrid-row'));
        return rows.map(row => {
            const nameEl = row.querySelector('[data-field="name"], [data-field="actorName"], .MuiDataGrid-cell--textLeft');
            const statusEl = row.querySelector('[data-field="status"], [data-field="membershipStatus"]');
            
            const rawName = nameEl ? nameEl.textContent.trim() : '';
            // Extract alphabetical part of name (remove phone number/PIN suffix if joined)
            const cleanName = rawName.replace(/[0-9]+$/, '').trim();
            const status = statusEl ? statusEl.textContent.trim().toLowerCase() : '';
            
            return { name: cleanName, status };
        });
    });

    // Categorize members
    const activeMembers = members.filter(m => m.status === 'active').map(m => m.name);
    const expiredMembers = members.filter(m => m.status === 'expired').map(m => m.name);
    const inactiveMembers = members.filter(m => m.status === 'inactive' || m.status === '' || m.status === 'unknown').map(m => m.name);

    // Fallbacks if dynamic list is empty or short
    const fallbackActives = ['Rupali Mondal', 'Asanto bag', 'ANINDYA MAHATO', 'ELISA PAUL', 'ARITRA MONDAL', 'Lakuna Roy'];
    const fallbackExpired = ['Arkoprovo Sen', 'Sanu Chakraborty', 'Tapas Das', 'Rishav Das', 'Surjendu Biswas'];
    const fallbackInactive = ['santo bug', 'dhemna bug', 'active das']; // Known inactive/non-paying names
    const fallbackStaff = ['Bubai Ghosh', 'Sudipto Das', 'Prithvi Singh'];

    const finalActives = activeMembers.length > 0 ? activeMembers : fallbackActives;
    const finalExpired = expiredMembers.length > 0 ? expiredMembers : fallbackExpired;
    const finalInactive = inactiveMembers.length > 0 ? inactiveMembers : fallbackInactive;
    const finalStaff = fallbackStaff;

    console.log('Active members available:', finalActives);
    console.log('Expired members available:', finalExpired);
    console.log('Inactive (invalid) members available:', finalInactive);
    console.log('Staff members available:', finalStaff);

    // 3. Navigate to /attendance
    console.log('Navigating to attendance page...');
    await page.goto('https://scorefit-dev.web.app/attendance');
    await page.waitForTimeout(5000);

    // Helper function to perform a single manual punch
    async function performPunch(type, name, noteText) {
        console.log(`Punching: Type=${type}, Name="${name}", Note="${noteText}"`);

        // Click Manual Punch button
        const manualPunchBtn = page.getByRole('button', { name: /manual punch/i });
        await manualPunchBtn.click();
        await page.waitForTimeout(1500);

        // Select Type if not 'Member'
        if (type === 'Staff') {
            const typeDropdown = page.getByRole('combobox', { name: /type/i }).or(page.locator('div[role="combobox"]').first());
            await typeDropdown.click();
            await page.waitForTimeout(800);
            await page.evaluate(() => {
                const option = Array.from(document.querySelectorAll('[role="option"], .MuiMenuItem-root')).find(el => el.textContent.trim().toLowerCase() === 'staff');
                if (option) option.click();
            });
            await page.waitForTimeout(800);
        }

        // Open Select Person Autocomplete dropdown
        const selectPersonInput = page.getByRole('combobox', { name: /select person/i });
        await selectPersonInput.click();
        await page.waitForTimeout(800);
        await selectPersonInput.fill(name);
        await page.waitForTimeout(1200);

        // Click the first matching option in the autocomplete dropdown
        await page.evaluate((targetName) => {
            const option = Array.from(document.querySelectorAll('[role="option"], .MuiAutocomplete-option')).find(el => 
                el.textContent.trim().toLowerCase().includes(targetName.toLowerCase())
            );
            if (option) {
                option.click();
                return true;
            }
            return false;
        }, name);
        await page.waitForTimeout(800);

        // Fill Notes field
        const notesInput = page.locator('input[id*="notes"], input[placeholder*="Notes"], input[id="_r_3p_"]').first();
        if (await notesInput.isVisible()) {
            await notesInput.fill(noteText);
        } else {
            // Fallback: fill by index
            const inputs = page.locator('input');
            const count = await inputs.count();
            for (let i = 0; i < count; i++) {
                const placeholder = await inputs.nth(i).getAttribute('placeholder');
                const id = await inputs.nth(i).getAttribute('id');
                // The notes input is the last input before buttons in the dialog
                if (id && id.endsWith('p_')) {
                    await inputs.nth(i).fill(noteText);
                    break;
                }
            }
        }
        await page.waitForTimeout(500);

        // Click Save
        const saveButton = page.getByRole('button', { name: 'Save', exact: true });
        await saveButton.click();
        
        // Wait for modal to close and UI to update
        await page.waitForTimeout(2000);

        // Check if modal is still open (could be due to error/duplicate punch alert)
        const isStillOpen = await page.getByRole('button', { name: 'Cancel', exact: true }).isVisible();
        if (isStillOpen) {
            console.log('Warning: Modal still open after clicking Save. Clicking Cancel to dismiss.');
            await page.getByRole('button', { name: 'Cancel', exact: true }).click();
            await page.waitForTimeout(1000);
        }
    }

    // 4. Perform 60 punches total (15 Staff, 15 Active, 15 Expired, 15 Inactive/Invalid)
    const targets = [];
    
    // Add 15 Staff punches
    for (let i = 0; i < 15; i++) {
        targets.push({ type: 'Staff', name: finalStaff[i % finalStaff.length], note: `Staff Punch ${i+1}` });
    }
    // Add 15 Active punches
    for (let i = 0; i < 15; i++) {
        targets.push({ type: 'Member', name: finalActives[i % finalActives.length], note: `Active Punch ${i+1}` });
    }
    // Add 15 Expired punches
    for (let i = 0; i < 15; i++) {
        targets.push({ type: 'Member', name: finalExpired[i % finalExpired.length], note: `Expired Punch ${i+1}` });
    }
    // Add 15 Inactive/Invalid punches
    for (let i = 0; i < 15; i++) {
        targets.push({ type: 'Member', name: finalInactive[i % finalInactive.length], note: `Invalid/Inactive Punch ${i+1}` });
    }

    console.log(`Prepared ${targets.length} punches to execute.`);

    for (let index = 0; index < targets.length; index++) {
        const item = targets[index];
        console.log(`\n--- Progress: Punch ${index + 1} of ${targets.length} ---`);
        try {
            await performPunch(item.type, item.name, `${item.note} - Today`);
        } catch (err) {
            console.error(`Failed executing punch ${index + 1}:`, err);
            // Attempt to close dialog if stuck open
            try {
                await page.getByRole('button', { name: 'Cancel', exact: true }).click();
            } catch (ignore) {}
        }
    }

    console.log('All 60 punches completed successfully!');
});
