const { test, expect, request } = require('@playwright/test');
const { faker } = require('@faker-js/faker');
const { APIUtils } = require('./utils/api-utils');

const loginPayload = { userEmail:"tadeu@test.com", userPassword:"Test@123" };
const orderPayload = { orders: [{ country: "Brazil", productOrderedId: "6a1b80c417ee3e78baab6cf1" }] };
const fakePayloadOrders = { data: [], message: 'No Orders' };
let response;
// let token;

test.beforeAll(async() => {

    const apiContext = await request.newContext();
    const apiUtils = new APIUtils(apiContext, loginPayload);
    // const loginResponse = await apiContext.post('https://rahulshettyacademy.com/api/ecom/auth/login', {
    //     data: loginPayload
    // })
    // expect(loginResponse.ok()).toBeTruthy();
    // const response = await loginResponse.json();
    // token = response.token;
    response = await apiUtils.createOrder(orderPayload);
});

test('API client login', async ({ page }) => {
    
    const url = 'https://rahulshettyacademy.com/client';
    const routeUrl = 'https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*'

    await page.pause();
    await page.addInitScript(value => {
        window.localStorage.setItem('token', value);
    }, response.token);

    await page.goto(url);
    await page.route(routeUrl, async route => {
            // intercept response -> API response -> { playwright fake response } -> browser -> render data on front-end
            const response = await page.request.fetch(route.request());
            const originalBody = await response.json();
            let body = JSON.stringify(fakePayloadOrders);
            console.log('fakeBody:', body);
            console.log('originalBody:', originalBody);
            route.fulfill({
                response,
                body
            });
        }
    );
    await page.locator('button[routerLink*="myorders"]').click();
    await page.pause();
    await page.waitForResponse(routeUrl);
    // await page.pause();
    console.log('UI Locator: ', await page.locator('.mt-4').textContent());
});