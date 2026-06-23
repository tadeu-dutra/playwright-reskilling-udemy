const { test, expect } = require('@playwright/test');
const { faker } = require('@faker-js/faker');
const { testData } = require('./data/test-data');

let user = {};
const BASE_URL = 'https://eventhub.rahulshettyacademy.com';

/**
 * What you are testing:
 * Create a brand new event from the admin panel, 
 * then complete a booking for that event, 
 * and finally verify the seat count drops by exactly 1.
 */
test('@rahulshettyacademy assignment', async ({ page }) => {

    user = testData.user;
    await login(page);
    await createEvent(page);
    await findEventAndCaptureSeats(page);
    await startBooking(page);
    await fillBookingForm(page);
    await verifyBookingConfirmation(page);
    await verifyMyBookings(page);
    await verifySeatReduction(page);
});

/**
 * Step 1 — Login
    - Navigate to /login
    - Fill email field (locate by placeholder you@email.com)
    - Fill password field (locate by label Password)
    - Click the login button (locate by id #login-btn)
    - Assert: link with text Browse Events → is visible (confirms login success)
 */
async function login(page) {

    

    // user = {
    //     username: 'tadeu@test.com',
    //     password: 'Test@123',
    //     totalSeats: '100'
    // }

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

    await page.pause();
    await expect(elements.events).toContainText('Browse Events');
}

/**
 * Step 2 — Create a new event
    - Navigate to /admin/events
    - Generate a unique event title using Test Event ${Date.now()} — store this in a variable, you will need it throughout the test
    - Fill Title field (locate by id #event-title-input)
    - Fill Description textarea (locate using #admin-event-form textarea)
    - Fill City field (locate by label City)
    - Fill Venue field (locate by label Venue)
    - Fill Event Date & Time field (locate by label Event Date & Time) — use your futureDateValue() helper
    - Fill Price ($) field (locate by label Price ($)) — use any number e.g. 100
    - Fill Total Seats field (locate by label Total Seats) — use 50
    - Click the submit button (locate by id #add-event-btn)
    - Assert: toast message Event created! is visible
 */
async function createEvent(page) {
    const elements = {
        openAdmin: page.getByRole('button', { name: 'Admin' }),
        manageEvents: page.getByRole('navigation').getByRole('link', { name: 'Manage Events' }),
        adminEventForm: page.getByTestId('admin-event-form'),
        titleInput: page.locator('#event-title-input'),
        descriptionInput: page.locator('#admin-event-form textarea'),
        categorySelect: page.locator('#category'),
        cityInput: page.getByLabel('City'),
        venueInput: page.getByLabel('Venue'),
        dateInput: page.getByLabel('Event Date & Time'),
        price: page.getByLabel('Price ($)'),
        totalSeats: page.getByLabel('Total Seats'),
        imageURL: page.getByLabel('Image URL (optional)'),
        addEventButton: page.locator('#add-event-btn')
    }

    testData.event.name = getEventName();
    testData.event.date = futureDateValue(7);
    console.log('testData.event.name:', testData.event.name);
    console.log('testData.event.date:', testData.event.date);
    
    await elements.openAdmin.click();
    await elements.manageEvents.click();
    await elements.adminEventForm.waitFor( { state: 'visible' } );
    await elements.titleInput.fill(testData.event.name);
    await elements.descriptionInput.fill(faker.company.catchPhrase());
    await elements.categorySelect.selectOption({ label: 'Workshop' });
    await elements.cityInput.fill(faker.location.city());
    await elements.venueInput.fill(faker.location.streetAddress());
    await elements.dateInput.fill(testData.event.date);
    await elements.price.fill(faker.commerce.price());
    await elements.totalSeats.fill(testData.event.totalSeats);
    await elements.imageURL.fill(faker.image.url());
    await elements.addEventButton.click();
    const successToast = page.getByText('Event created!');
    await expect(successToast).toBeVisible();
}

/**
 * Step 3 — Find the event card and capture seats
    - Navigate to /events
    - Get all event cards (locate by data-testid="event-card")
    - Assert the first card is visible (confirms page loaded)
    - From all cards, filter for the one that contains your event title text
    - Assert the matched card is visible (timeout 5 seconds)
    - Read the seat count text from that card (locate element containing text seat, parse integer from its inner text) — store this as seatsBeforeBooking
 */
async function findEventAndCaptureSeats(page) {

    const elements = {
        eventCards: page.getByTestId('event-card'),
        searchEvent: page.getByPlaceholder('Search events, venues…'),
    }

    await page.goto(BASE_URL + '/events');
    await elements.searchEvent.waitFor({ state: 'visible' });
    await elements.searchEvent.fill(testData.event.name);
    
    const targetCard = await elements.eventCards.filter({ hasText: testData.event.name });
    await targetCard.waitFor({ state: 'visible', timeout: 5000 });

    const seatsBeforeBookingText = await targetCard.locator('.text-emerald-600').textContent();
    testData.event.seatsBeforeBooking = seatsBeforeBookingText.trim().split(' ')[0];
    console.log('testData.event.seatsBeforeBooking:', testData.event.seatsBeforeBooking);
}

/**
 * Step 4 — Start booking
    - On the matched event card, click the Book Now button (locate by data-testid="book-now-btn" inside the card)
 */
async function startBooking(page) {

    const elements = {
        bookNowButton: page.getByTestId('book-now-btn')
    }

    await elements.bookNowButton.click();
}

/**
 * Step 5 — Fill booking form
    - Assert: element with id #ticket-count has text 1 (default quantity)
    - Fill Full Name (locate by label Full Name)
    - Fill Email (locate by id #customer-email)
    - Fill Phone (locate by placeholder +91 98765 43210)
    - Click the confirm button (locate by CSS class .confirm-booking-btn)
 */
async function fillBookingForm(page) {
    
    const elements = {
        ticketCounter: page.locator('form .items-center .ticket-count'),
        fullName: page.getByLabel('Full Name'),
        email: page.locator('#customer-email'),
        phone: page.getByPlaceholder('+91 98765 43210'),
        confirmButton: page.locator('.confirm-booking-btn')
    }

    await elements.ticketCounter.waitFor({ state: 'visible' });
    await expect(elements.ticketCounter).toHaveText(/1/);

    await elements.fullName.fill(faker.person.fullName());
    await elements.email.fill(faker.internet.email());

    const phone = `+${faker.string.numeric(2)} ${faker.string.numeric(5)} ${faker.string.numeric(4)}`;
    await elements.phone.fill(phone);
    
    await elements.confirmButton.click();
}

/**
 * Step 6 — Verify booking confirmation
    - Locate the booking reference element (locate by CSS class .booking-ref, take .first())
    - Assert it is visible
    - Read its inner text, trim it — store as bookingRef
 */
async function verifyBookingConfirmation(page) {

    const elements = {
        bookingRef: page.locator('.booking-ref')
    }
    
    await elements.bookingRef.first().waitFor();
    expect(await elements.bookingRef.first()).toBeVisible();

    testData.event.bookingRef = await elements.bookingRef.innerText();
    console.log('testData.event.bookingRef:', testData.event.bookingRef);
}

/**
 * Step 7 — Verify in My Bookings
    - Click the link View My Bookings
    - Assert: URL is BASE_URL/bookings
    - Get all booking cards (locate by id #booking-card)
    - Assert the first booking card is visible
    - Filter booking cards for the one that contains an element with class .booking-ref matching your bookingRef text
    - Assert that matched card is visible
    - Assert that matched card contains your eventTitle text
 */
async function verifyMyBookings(page) {

    const elements = {
        viewMyBookings: page.getByRole('button', { name: 'View My Bookings' }),
        bookingCards: page.locator('#booking-card'),
        bookingRef: page.locator('.booking-ref'),
        eventTitle: page.getByTestId('booking-card'),
        bookingCardsTitle: page.locator('#booking-card h3')
    }

    await elements.viewMyBookings.click();
    await page.waitForURL(BASE_URL.concat('/bookings'));

    await elements.bookingCards.first().waitFor(); 
    await expect(elements.bookingCards.first().isVisible()).toBeTruthy();

    const titles = await elements.bookingCardsTitle.allTextContents();
    console.log('bookingCards titles:', titles);

    const bookingCard = elements.bookingCards.filter({ hasText: testData.event.bookingRef });
    await bookingCard.waitFor({ state: 'visible' });

    // Assert that matched booking card contains your eventTitle text
    await expect(bookingCard).toContainText(testData.event.name);
}

/**
 * Step 8 — Verify seat reduction
    - Navigate back to /events
    - Assert the first event card is visible
    - Filter cards again using hasText: eventTitle
    - Assert the card is visible
    - Read the seat count text again (same as Step 3) — store as seatsAfterBooking
    - Assert: seatsAfterBooking === seatsBeforeBooking - 1
 */
async function verifySeatReduction(page) {

    const elements = {
        eventCards: page.getByTestId('event-card'),
        searchEvent: page.getByPlaceholder('Search events, venues…'),
    }

    await page.goto(BASE_URL + '/events');
    await elements.eventCards.first().waitFor({ state: 'visible' });
    await expect(elements.eventCards.first().isVisible()).toBeTruthy();
    
    const targetCard = await elements.eventCards.filter({ hasText: testData.event.name });
    await targetCard.waitFor({ state: 'visible', timeout: 5000 });
    await expect(targetCard.isVisible()).toBeTruthy();

    const seatsAfterBookingText = await targetCard.locator('.text-emerald-600').textContent();
    testData.event.seatsAfterBooking = seatsAfterBookingText.trim().split(' ')[0];
    console.log('testData.event.seatsAfterBooking:', testData.event.seatsAfterBooking);

    expect(Number(testData.event.seatsAfterBooking)).toBe(Number(testData.event.seatsBeforeBooking) - 1);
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