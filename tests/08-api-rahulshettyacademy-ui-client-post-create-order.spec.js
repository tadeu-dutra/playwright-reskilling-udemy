const { test, expect, request } = require('@playwright/test');
const { faker } = require('@faker-js/faker');

const loginPayload = { userEmail: "tadeu@test.com", userPassword: "Test@123" };
const createOrderPayload = { orders: [{ country: "Brazil", productOrderedId: "6960eac0c941646b7a8b3e68" }] }
let token;
let orderId;

test.beforeAll(async() => {

    const apiContext = await request.newContext();
    const loginResponse = await apiContext.post('https://rahulshettyacademy.com/api/ecom/auth/login', {
        data: loginPayload
    })
    expect(loginResponse.ok()).toBeTruthy();
    const loginResponseJson = await loginResponse.json();
    token = loginResponseJson.token;

    const createOrderResponse = await apiContext.post('https://rahulshettyacademy.com/api/ecom/order/create-order', {
        headers: {
            'Authorization': token,
            'Content-Type': 'application/json'
        },
        data: createOrderPayload,
    })
    const createOrderResponseJson = await createOrderResponse.json();
    orderId = createOrderResponseJson.orders[0];
});

test.beforeEach(() => {
});

test('API client login', async ({ page }) => {
    
    /////////////// Insert API Token (must be before accessing the url)
    await page.addInitScript(value => {
        window.localStorage.setItem('token', value);
    }, token);

    // console.log('hi ' + token)
    const url = 'https://rahulshettyacademy.com/client';
    await page.goto(url);
    const user = {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: 'tadeu@test.com',
        password: 'Test@123',
        phoneNumber: '43' + faker.string.numeric(8),
        occupation: 'Engineer',
        productName: 'ZARA COAT 3',
        country: 'Brazil',
    };

    const elements = {
        registerHere: page.getByText("Register here"),
        firstName: page.getByLabel('First Name'),
        lastName: page.getByLabel('Last Name'),
        email: page.getByPlaceholder('email@example.com'),
        phoneNumber: page.getByPlaceholder('enter your number'),
        occupation: page.getByRole('combobox'),
        genderMale: page.getByRole('radio', { name: 'Male', exact: true }),
        password: page.getByRole('textbox', { name: 'Passsword' }),
        confirmPassword: page.getByLabel('Confirm Password'),
        terms: page.getByRole('checkbox'),
        registerButton: page.getByRole('button', { name: 'Register' }),
        loginButton: page.getByRole('button', { name: 'Login' }),

        cardTitles: page.locator('.card-body b'),
        products: page.locator('.card-body'),
        isCartItemDisplayed: page.locator('div li'),
        checkoutButton: page.getByRole('button', { name: 'Checkout' }),
        expireDateCombobox: page.getByRole('combobox'),
        ccvCode: page.locator('.form__cc [class="field small"] [class="input txt"]'),
        nameOnCard: page.locator('.form__cc [class="field"] [class="input txt"]'),
        country: page.getByPlaceholder('Select Country'),
        countryOptions: page.locator('section.ta-results'),
        shippingEmail: page.locator('.user__name [type="text"]'),
        placeOrderButton: page.getByText('PLACE ORDER'),
        orderConfirmationHeroText: page.locator('.hero-primary'),
        orderId: page.locator('.em-spacer-1 .ng-star-inserted'),
        ordersButton: page.getByRole('button', { name: 'ORDERS' }),
        isMyOrdersTableVisible: page.locator('app-myorders table'),
        myOrdersRows: page.locator('app-myorders table tbody tr'),
        orderIdOrderSummary: page.locator('.email-wrapper .col-text'),
        addressesInfoOrderSummary: page.locator('div.address'),
        productOrderedName: page.locator('.artwork-card-info .title'),
        viewOrdersButton: page.locator('.btn-container [routerLink="/dashboard/myorders"]'),
        continueShopping: page.locator('button[routerlink="/dashboard"]'),
        logoutButton: page.locator('.fa-sign-out'),
        goBackToCartButton: page.getByRole('button', { name: 'Go Back to Cart' })
    }

    

    // /////////// 1. Register Page
    // // await elements.registerHere.click();
    // // await elements.firstName.fill(user.firstName);
    // // await elements.lastName.fill(user.lastName);
    // // await elements.email.fill(user.email);
    // // await elements.phoneNumber.fill(user.phoneNumber);
    // // await elements.occupation.selectOption({ label: user.occupation });
    // // await elements.genderMale.check();
    // // await expect(elements.genderMale).toBeChecked();
    // // expect(await elements.genderMale.isChecked()).toBeTruthy();
    // // await elements.password.fill(user.password);
    // // await elements.confirmPassword.fill(user.password);
    // // await elements.terms.check();
    // // await expect(elements.terms).toBeChecked();
    // // await elements.registerButton.click();
    
    // /////////////// 2. Login Page
    // // await elements.loginSectionWrapper.waitFor();
    // // await elements.loginButton.click();
    // // await elements.email.fill(user.email);
    // // await elements.password.fill(user.password);
    // // await elements.loginButton.click();

    

    // /////////////// 3. Products Page
    // await elements.cardTitles.last().waitFor();
    // await elements.products
    //     .filter({ has: page.getByText(user.productName, { exact: true }) })
    //     .getByRole('button', { name: 'Add to Cart' })
    //     .click();

    // /////////////// 4. Cart Page
    // await page.getByRole('listitem').getByRole('button', { name: 'Cart' }).click();
    // await elements.isCartItemDisplayed.first().waitFor();
    // await expect(page.getByText(user.productName)).toBeVisible();
    // await elements.checkoutButton.click();
    
    // /////////////// 5. Payment Page
    // await elements.expireDateCombobox.nth(0).selectOption({ label: '11' });
    // await elements.expireDateCombobox.nth(1).selectOption({ label: '30' });
    // await elements.ccvCode.fill('737');
    // await elements.nameOnCard.fill(user.lastName.toUpperCase() + ' ' + user.firstName);
    // await elements.country.pressSequentially('bra', { delay: 150 });
    // await page.getByRole('button', { name: "Brazil" }).click();
    // await elements.placeOrderButton.click();
    
    // /////////////// 6. Order Confirmation Page
    // expect(await page.getByText(/THANKYOU FOR THE ORDER\./i)).toBeVisible();
    // expect(await page.getByText(user.productName)).toBeVisible();
    
    // const orderId = await elements.orderId.textContent();
    const normalizedOrderId = orderId.replace(/\|/g, '').trim();

    expect(normalizedOrderId).not.toBeNull();
    await elements.ordersButton.click();

    /////////////// 7. My Orders Page
    await elements.isMyOrdersTableVisible.waitFor({ timeout: 10 * 1000 });
    await elements.myOrdersRows
        .filter({ hasText: normalizedOrderId })
        .getByRole('button', { name: 'View' })
        .click();
        
    /////////////// Order Summary (/order-details)
    // const orderIdDetails = await elements.orderIdOrderSummary.textContent();
    // expect(orderId.includes(orderIdDetails.trim())).toBeTruthy();
    // await page.pause();
    // await expect(elements.orderIdOrderSummary.textContent()).toBeVisible();
    expect(await page.getByText(normalizedOrderId)).toBeVisible();
    await page.pause();

    const addresses = elements.addressesInfoOrderSummary;
    await expect(addresses).toHaveCount(2);
    // Making sure that both billing and shipping addresses match the user email and country
    for (const address of await addresses.all()) {
        
        const title = address.locator('div.content-title');
        const email = address.locator('p').first();
        const country = address.locator('p').last();
        
        console.log(`Checking ${await title.textContent()}`);
        await expect(email).toContainText(user.email);
        await expect(country).toContainText(user.country);
    }
    // await page.pause();

    const productOrderedName = await elements.productOrderedName.textContent();
    console.log(`Product ordered: ${productOrderedName.trim()}`);
    expect(productOrderedName.trim()).toEqual(user.productName);
    await page.pause();

    // View Orders
    await elements.viewOrdersButton.click();
    await elements.isMyOrdersTableVisible.waitFor();
    // Go Back to Cart
    await elements.goBackToCartButton.click();
    // Check No Products in your Cart Blink Error Message
    // Continue Shopping
    // await page.pause();
    // await page.getByRole('button', { name: 'Continue Shopping❯' }).click();
    await elements.continueShopping.click();

    // Assertions
    await elements.cardTitles.last().waitFor();
    expect(await elements.cardTitles.last({ timeout: 10 * 1000 })).toBeTruthy();
    
    // Sign Out
    await elements.logoutButton.click();
    await page.pause();
})