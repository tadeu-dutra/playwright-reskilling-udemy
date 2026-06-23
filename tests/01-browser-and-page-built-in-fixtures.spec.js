const { test, expect } = require('@playwright/test');
import { chromium } from 'playwright';

/**
 * Demonstrates usage of Playwright's built-in `browser` fixture.
 *
 * Flow:
 * 1. Create a new browser context from the shared browser instance.
 * 2. Create a new page inside the context.
 * 3. Navigate to the target website.
 * 4. Retrieve and verify the page title.
 *
 * Notes:
 * - Recommended when multiple isolated contexts are required.
 * - The `browser` fixture is automatically managed by Playwright Test.
 */
test('@architecture Browser Context Playwright Test', async ({ browser }) => {

    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('https://practice.sdetunicorns.com/');
    
    const title = await page.title();
    console.log(`Page title: ${title}`);
    await expect(page).toHaveTitle(title);
});

/**
 * Demonstrates usage of Playwright's built-in `page` fixture.
 *
 * Flow:
 * 1. Use the auto-created page fixture.
 * 2. Navigate directly to the target website.
 * 3. Retrieve and verify the page title.
 *
 * Notes:
 * - Simplest and most common Playwright test setup.
 * - Best suited for standard end-to-end test scenarios.
 * - Playwright automatically creates and disposes the page.
 */
test('@architecture Page Playwright Test', async ({ page }) => {

    await page.goto('https://www.google.com/');

    const title = await page.title();
    console.log(`Page title: ${title}`);
    await expect(page).toHaveTitle(title);
});

/**
 * Demonstrates the Playwright browser hierarchy architecture.
 *
 * Hierarchy:
 * Browser -> BrowserContext -> Page
 *
 * Flow:
 * 1. Launch a browser manually.
 * 2. Create a browser context.
 * 3. Create a page inside the context.
 * 4. Navigate to the target website.
 * 5. Retrieve and verify the page title.
 *
 * Notes:
 * - Uses the Playwright library directly instead of Playwright Test fixtures.
 * - Useful for understanding Playwright internals and architecture.
 * - Manual cleanup is recommended when launching browsers manually.
 */
test('@architecture Hierarchy Architecture Test', async () => {

    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('https://www.google.com/');

    const title = await page.title();
    console.log(`Page title: ${title}`);
    await expect(page).toHaveTitle(title);
});