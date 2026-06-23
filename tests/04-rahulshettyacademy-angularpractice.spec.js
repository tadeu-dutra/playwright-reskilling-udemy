const { test, expect } = require('@playwright/test');

test('@special-locators rahulshettyacademy angularpractice', async ({ page }) => {

    const BASE_URL = 'https://rahulshettyacademy.com/angularpractice/';

    await page.goto(BASE_URL);
    await page.getByLabel('Check me out if you Love IceCreams!').click();
    await page.getByLabel('Employed').check();
    await expect(page.getByLabel('Employed')).toBeChecked();
    expect(await page.getByLabel('Employed').isChecked()).toBeTruthy();
    await page.getByLabel('Gender').selectOption('Female');
    await page.getByPlaceholder('Password').fill('password');
    await page.getByRole('button', { name: 'Submit' }).click();
    await page.getByText('Success! The Form has been submitted successfully!.').isVisible();
    await page.getByRole('link', { name: 'Shop' }).click();

    await page.locator('app-card').filter({ hasText: 'Nokia Edge' }).getByRole('button').click();

    const user = {
        name: 'John Doe',
        email: 'john.doe@example.com'
    };

    const elements = {
        nameInput: page.locator('input[name="name"]'),
        emailInput: page.locator('input[name="email"]'),
        submitButton: page.locator('input[type="submit"]'),
        successMessage: page.locator('.alert-success'),
    };
});