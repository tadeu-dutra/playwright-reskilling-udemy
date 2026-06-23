const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://rahulshettyacademy.com/loginpagePractise';

test('@rahulshettyacademy ui', async ({ page }) => {

    const user = {
        validUsername: 'rahulshettyacademy',
        invalidUsername: 'rahulshetty',
        password: 'Learning@830$3mK2',
    };

    const elements = {
        documentsLink: page.locator('[href*="documents-request"]'),
        fieldUsername: page.locator('#username'),
        fieldPassword: page.locator('[type="password"]'),
        dropdownRole: page.locator('select.form-control'),
        radioButtonProfile: page.locator('.customradio .radiotextsty'),
        popup: page.locator('.modal-content'),
        popupOkay: page.locator('.modal-content .modal-footer button.btn-success'),
        checkboxTerms: page.locator('#terms'),
        buttonSignIn: page.locator('#signInBtn'),
        errorMessage: page.locator("[style*='block']"),
        appCardList: page.locator('app-card-list'),
        listCardTitles: page.locator('.card-body a')
    }

    await page.goto(BASE_URL);

    // Try to login with invalid credentials
    await expect(elements.documentsLink).toHaveAttribute('class', 'blinkingText');
    await elements.fieldUsername.fill(user.invalidUsername);
    await elements.fieldPassword.fill(user.password);
    await elements.dropdownRole.selectOption('consult');
    await elements.radioButtonProfile.last().click();
    await elements.popup.waitFor({ timeout: 10 * 1000, state: 'visible' });
    await elements.popupOkay.click();
    await expect(elements.radioButtonProfile.last()).toBeChecked();
    await elements.checkboxTerms.check();
    await expect(elements.checkboxTerms).toBeChecked();
    await elements.checkboxTerms.uncheck();
    await expect(elements.checkboxTerms).not.toBeChecked();
    expect(await elements.checkboxTerms.isChecked()).toBeFalsy();
    await elements.buttonSignIn.click();

    // Error Message Assertion
    await expect(elements.errorMessage).toContainText('Incorrect');

    // Login with valid credentials
    await elements.fieldUsername.fill('');
    await elements.fieldUsername.fill(user.validUsername);
    await elements.buttonSignIn.click();

    // Successful Login Assertions
    await page.pause();
    const appCardList = elements.appCardList;
    await appCardList.waitFor();
    await elements.listCardTitles.first().waitFor(); 
    await expect(elements.listCardTitles.first()).toBeTruthy();
    
    // Print all the titles
    console.log(await elements.listCardTitles.allTextContents());
});

test('@rahulshettyacademy Child Window', async ({ browser }) => {

    const context = await browser.newContext();
    const page = await context.newPage();
    
    const elements = {
        documentsLink: page.locator('[href*="documents-request"]'),
        usernameInput: page.locator('#username')
    }

    await page.goto(BASE_URL);

    const [ childPage ] = await Promise.all([
        context.waitForEvent('page'),
        elements.documentsLink.click()
    ])

    const text = await childPage.locator('p.red').textContent();
    const siteDomain = text.split('@')[1].split(' ')[0];

    await elements.usernameInput.fill(siteDomain);
    expect(await elements.usernameInput.inputValue()).toEqual(siteDomain);
});