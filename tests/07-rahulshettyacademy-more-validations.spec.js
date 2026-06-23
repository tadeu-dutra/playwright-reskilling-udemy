const { test, expect } = require('@playwright/test')

test('go back and go forward validation', async({ page }) => {
    await page.goto('https://rahulshettyacademy.com/automationPractice');
    await page.goto('https://www.google.com');
    await page.goBack();
    await page.goForward();
});

test('hide and show validation', async({ page }) => {
    await page.goto('https://rahulshettyacademy.com/automationPractice');
    await expect(page.locator('#displayed-text')).toBeVisible();
    await page.locator('#hide-textbox').click();
    await expect(page.locator('#displayed-text')).toBeHidden();
});

test('dialog popup validation', async({ page }) => {
    await page.goto('https://rahulshettyacademy.com/automationPractice');
    page.on('dialog', dialog => dialog.accept());
    // page.on('dialog', dialog => dialog.dismiss());
    await page.locator('#confirmbtn').click();
});

test('hover validation', async({ page }) => {
    await page.goto('https://rahulshettyacademy.com/automationPractice');
    await page.locator('#mousehover').hover();
});

test('iframe validation', async({ page }) => {
    await page.goto('https://rahulshettyacademy.com/automationPractice');
    const framePage = page.frameLocator('#courses-iframe');
    await framePage.locator('li a[href*="lifetime-access"]:visible').click();
    const textCheck = await framePage.locator('.text h2').textContent();
    console.log('number of members from iframe' + textCheck.split(' ')[1]);
});

