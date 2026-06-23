const { test, expect, request } = require('@playwright/test');
const { faker } = require('@faker-js/faker');

const loginPayload = { userEmail:"tadeu@test.com", userPassword:"Test@123" };
let token;
const fakePayloadOrders = { data: [], message: 'XXXXXXXXXXXX' };

test.beforeAll(async() => {

    const apiContext = await request.newContext();
    const loginResponse = await apiContext.post('https://rahulshettyacademy.com/api/ecom/auth/login', {
        data: loginPayload
    })
    expect(loginResponse.ok()).toBeTruthy();
    const response = await loginResponse.json();
    token = response.token;
});

test('Security test network intercept', async ({ page }) => {
    
    const url = 'https://rahulshettyacademy.com/client';
    const urlToBeIntercepted = 'https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*'

    await page.addInitScript(value => {
        window.localStorage.setItem('token', value);
    }, token);

    await page.goto(url);
    await page.route(urlToBeIntercepted,
        async route => {
            // intercept response -> API response -> { playwright fake response } -> browser -> render data on front-end
            const response = await page.request.fetch(route.request());
            let body = JSON.stringify(fakePayloadOrders);
            route.fulfill({
                response,
                body
            });
        }
    );
    await page.locator('button[routerLink*="myorders"]').click();
    await page.waitForResponse(fakeUrl);
    // await page.pause();
    console.log(await page.locator('.mt-4').textContent());
});