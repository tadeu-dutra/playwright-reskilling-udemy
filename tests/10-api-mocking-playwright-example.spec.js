import { test, expect } from '@playwright/test';

test.describe('Mocking an API call', () => {

    test('mocks a fruit and does not call API', async ({ page }) => {

        // Mock the API call before navigating
        await page.route('*/**/api/v1/fruits', async(route) => {
            const json = [{ name: 'Dragon Fruit', id: 21 }];
            await route.fulfill({ json });
        })

        await page.goto('https://demo.playwright.dev/api-mocking');
        // await page.pause();

        // Assert that Dragon Fruit is visible amongst the fruits
        await expect(page.getByText('Dragon Fruit')).toBeVisible();
        await expect(page.getByText('Kiwi')).not.toBeVisible();
    });
});

test.describe('Intercepting the request and modifying it', () => {

    test.only('gets the json from api and adds a new fruit', async ({ page }) => {

        // Get the response and add to it
        await page.route('*/**/api/v1/fruits', async (route) => {
            const response1 = await route.fetch();
            const response2 = await route.fetch();

            const json = await response1.json();
            const jsonModified = await response2.json();
            
            json.push({ name: 'Dragon Fruit', id: 100 });
            jsonModified.push({ name: 'Tomate', id: 3 });

            console.log('Original JSON:', json);
            console.log('Modified JSON:', jsonModified);
            await page.pause();
            // Fulfill using the original response
            await route.fulfill({ json });
        });

        await page.goto('https://demo.playwright.dev/api-mocking');
        // await page.pause();

        // Assert that the new fruit is visible
        await expect(page.getByText('Dragon Fruit')).toBeVisible();
        await expect(page.getByText('Kiwi')).toBeVisible();
    });
});

test.describe('Mocking with HAR files', () => {

    test('records or updates the HAR file', async ({ page }) => {

        // Get the response from the HAR file
        await page.routeFromHAR('./hars/fruits.har', {
            url: '*/**/api/v1/fruits',
            update: true
        });

        await page.goto('https://demo.playwright.dev/api-mocking');
        // await page.pause();

        // Assert the Dragron Fruit is visible
        await expect(page.getByText('xxxxxxx')).toBeVisible();
    });

    test('gets the json from HAR and checks the new fruit has been added', async ({ page }) => {

        // Replay API requests from HAR
        // Either use a matching response from the HAR,
        // or abort the request if nothing matches.
        await page.routeFromHAR('./hars/fruits.har', {
            url: '*/**/api/v1/fruits',
            update: false
        });

        await page.goto('https://demo.playwright.dev/api-mocking');
        // await page.pause();

        // Assert that the Dragon Fuit is visible
        await expect(page.getByText('Strawberry')).toBeVisible();
    });
});