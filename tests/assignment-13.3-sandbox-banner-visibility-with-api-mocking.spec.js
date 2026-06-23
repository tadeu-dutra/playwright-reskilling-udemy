const { test, expect } = require('@playwright/test');
const { faker } = require('@faker-js/faker');
const { testData } = require('./data/test-data');

/** Assignment 13.3: What you are testing: The sandbox warning banner on the Events page only appears when more than 5 events are loaded. You will use Playwright's route interception to mock the API response — no real data needed.*/

const BASE_URL = 'https://eventhub.rahulshettyacademy.com';

/**
 * What you are testing:
 * Create a brand new event from the admin panel, 
 * then complete a booking for that event, 
 * and finally verify the seat count drops by exactly 1.
 */
test('@rahulshettyacademy Single ticket booking is eligible for refund', async ({ page }) => {

    await loginAndGoToBooking(page);
    await bookFirstEventWithOneTicket(page);
    await navigateToBookingDetail(page);
    await validateBookingRef(page);
    await checkRefundEligibility(page);
    await validateResult(page);
});

/**
 * Step 1 - Login
    - Navigate to /login
    - Fill email field (locate by placeholder you@email.com)
    - Fill password field (locate by label Password)
    - Click the login button (locate by id #login-btn)
    - Assert: link with text Browse Events → is visible (confirms login success)
 */
async function loginAndGoToBooking(page) {

    const elements = {
        username: page.getByPlaceholder('you@email.com'),
        password: page.getByLabel('Password'),
        signIn: page.locator('#login-btn'),
        events: page.locator("[href='/events'] span")
    }

    await page.goto(BASE_URL);
    await elements.username.fill(testData.user.username);
    await elements.password.fill(testData.user.password);
    await elements.signIn.click();

    await expect(elements.events).toContainText('Browse Events');
}

/**
 * Step 2 — Book first event with 1 ticket (default)
    - Navigate to /events
    - Click Book Now on the very first event card (locate data-testid="event-card" → first → data-testid="book-now-btn")
    - Fill Full Name, Email (your email), Phone
    - Click confirm button (.confirm-booking-btn)
 */
async function bookFirstEventWithOneTicket(page) {

    const elements = {
        bookNowButton: page.getByTestId('book-now-btn'),
        bookingRef: page.locator('.booking-ref'),
        fullName: page.getByLabel('Full Name'),
        email: page.locator('#customer-email'),
        phone: page.getByPlaceholder('+91 98765 43210'),
        confirmButton: page.getByRole('button', { name: 'Confirm Booking' })
    }

    await page.goto(BASE_URL + '/events');

    await elements.bookNowButton.first().waitFor();
    await elements.bookNowButton.first().click();

    await elements.fullName.waitFor();
    await elements.fullName.fill(faker.person.fullName());
    await elements.email.fill(faker.internet.email());

    const phone = `+${faker.string.numeric(2)} ${faker.string.numeric(5)} ${faker.string.numeric(4)}`;
    await elements.phone.fill(phone);
    
    // await elements.confirmButton.waitFor({ state: 'visible' });
    await elements.confirmButton.click();
    const bookingConfirmed = page.getByText('Booking Confirmed! 🎉');
    await expect(bookingConfirmed).toBeVisible();

    const bookingRefElement = elements.bookingRef;
    await expect(bookingRefElement).toBeVisible();
    testData.event.bookingRef = await bookingRefElement.textContent();
}

/**
 * Step 3 — Navigate to booking detail
    - Click View My Bookings link
    - Assert URL is /bookings
    - Click the first View Details link
    - Assert: text Booking Information is visible on the page
 */
async function navigateToBookingDetail(page) {

    const elements = {
        viewMyBookings: page.getByRole('button', { name: 'View My Bookings' }),
        viewDetailsButton: page.getByRole('button', { name: 'View Details' }),
    }

    await elements.viewMyBookings.click();
    await page.waitForURL(BASE_URL.concat('/bookings'));

    await elements.viewDetailsButton.first().waitFor();
    await elements.viewDetailsButton.first().click();
    const bookingInformationText = page.getByText('Booking Information');
    await expect(bookingInformationText).toBeVisible();
}

/**
 * Step 4 — Validate booking ref
    - Read booking ref from page
    - Read event title from h1
    - Assert validation : "first character of booking ref equals first character of event title"
 */ 
async function validateBookingRef(page) {

    const elements = {
        h1Text: page.locator('main h1')
    }

    console.log('Booking Reference:', testData.event.bookingRef);

    await expect(page.getByText(testData.event.bookingRef).nth(1)).toBeVisible();
    const h1Text = await elements.h1Text.textContent();
    console.log('Event Title:', h1Text);

    await expect(page.getByText(h1Text).nth(0)).toBeVisible();
    await expect(testData.event.bookingRef.charAt(0)).toBe(h1Text.charAt(0));
}

/**
 * Step 5 — Check refund eligibility
    - Click the Check Refund Eligibility button
    - Assert: spinner element (#refund-spinner) is immediately visible
    - Assert: spinner is no longer visible within 6 seconds
 */
async function checkRefundEligibility(page) {
    
    const elements = {
        checkRefundButton: page.locator('#check-refund-btn'),
        refundSpinner: page.locator('#refund-spinner')
    }

    await elements.checkRefundButton.click();
    await expect(elements.refundSpinner).toBeVisible();
    await expect(elements.refundSpinner).not.toBeVisible({ timeout: 6000 });
}

/**
 * Step 6 — Validate result
    - Locate result element by id #refund-result
    - Assert it is visible
    - Assert it contains text Eligible for refund
    - Assert it contains text Single-ticket bookings qualify for a full refund
 */
async function validateResult(page) {

    const elements = {
        refundResult: page.locator('#refund-result')
    }

    await expect(elements.refundResult).toBeVisible();
    await expect(elements.refundResult).toContainText('Eligible for refund');
    await expect(elements.refundResult).toContainText('Single-ticket bookings qualify for a full refund');
}

/**
 * Generates a unique event name
 * @returns {string} Formatted name with first letter in upper case and a unique timestamp
 */
function getEventName() {

    const eventName = faker.hacker.verb() + ' ' + Date.now();
    return eventName.charAt(0).toUpperCase() + eventName.slice(1);
}

/**
 * Generates an ISO string for a future date based on the current timestamp.
 * @param {number} daysInFuture - Number of days to add from now.
 * @returns {string} Formatted as 'YYYY-MM-DDTHH:mm'
 */
function futureDateValue(daysAhead) {

    const date = new Date();
    date.setDate(date.getDate() + daysAhead);

    const pad = (n) => String(n).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T22:20`;
}

test.skip('@rahulshettyacademy Group ticket booking is NOT eligible for refund', async ({ page }) => {

    // TODO
});