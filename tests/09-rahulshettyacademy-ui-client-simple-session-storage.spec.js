const { test, expect } = require('@playwright/test');
const { faker } = require('@faker-js/faker');
let webContext = '';
const url = 'https://rahulshettyacademy.com/client';

let storageStatePath = '.auth/storageState.json';

// test.use({ storageState: storageStatePath });

test.beforeAll(async({ browser }) => {

    const context = await browser.newContext();
    const page = await context.newPage();
    const email = page.locator('#userEmail');
    const password = page.locator('#userPassword');
    const loginButton = page.getByRole('button', { name: 'Login' });
    await page.goto(url);

    await email.fill('tadeu@test.com');
    await password.fill('Test@123');
    await loginButton.click();
    // await page.waitForURL('**/dashboard/**');
    const cardTitles = page.locator('.card-body b');
    await cardTitles.first().waitFor(); // IT ALSO WORKS!

    console.log(await page.evaluate(() => localStorage));

    await context.storageState({ path: '.auth/storageState.json' });
    webContext = await browser.newContext({ storageState: '.auth/storageState.json' })
});

test('@api test case 1', async () => {

    const page = await webContext.newPage();
    await page.goto(url);
    const cardTitles = page.locator('.card-body b');
    
    await cardTitles.first().waitFor(); // IT ALSO WORKS!
    const allTitles = await cardTitles.allTextContents();
    console.log(allTitles);
});

test('@api test case 2', async () => {

    const page = await webContext.newPage();
    await page.goto(url);
    const cardTitles = page.locator('.card-body b');
    
    await cardTitles.first().waitFor(); // IT ALSO WORKS!
    const allTitles = await cardTitles.allTextContents();
    console.log(allTitles);

});
