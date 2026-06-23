const { test, expect } = require('@playwright/test');

test('@sdetunicorns user login with invalid credentials', async ({ page }) => {

    const BASE_URL = 'https://practice.sdetunicorns.com/';

    const user = {
        username: 'testuser',
        password: 'testpassword',
    }

    const elements = {
        myAccount: page.getByRole('link', { name: 'My account' }),
        username: page.locator('#username'),
        password: page.locator('#password'),
        signIn: page.locator('button[name="login"]'),
        errorMessage: page.locator(".woocommerce-error[role='alert']")
    }

    await page.goto(BASE_URL);
    await elements.myAccount.click();

    await elements.username.fill(user.username);
    await elements.password.fill(user.password);
    await page.pause();
    await elements.signIn.click();

    await expect(elements.errorMessage).toContainText('is incorrect');
});
