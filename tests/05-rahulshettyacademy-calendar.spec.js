const { test, expect } = require('@playwright/test');

test('@rahulshettyacademy calendar', async ({ page }) => {
    const url = 'https://rahulshettyacademy.com/seleniumPractise/#/offers';
    const month = '11';
    const day = '11';
    const year = '2026';
    const expectedList = [month, day, year];

    const elements = {
        calendarInput: page.locator('div.react-date-picker__inputGroup'),
        monthSelect: page.locator('.react-calendar__navigation__label'),
        selectedMonth: page.locator('.react-calendar__year-view__months__month'),
        selectedDay: page.locator('abbr', { hasText: `${day}` }), // 1. filter with hasText, 2. filter with exact match
        // some other alternatives..
        // selectedDay: page.locator('abbr').filter({ hasText: '11' })
        // selectedDay: page.locator('abbr:has-text("11")')
        // selectedDay: page.locator('//abbr[text()="11"]')
        deliveryDateInputs: page.locator('input.react-date-picker__inputGroup__input')
    };

    await page.goto(url);
    await elements.calendarInput.click();
    await elements.monthSelect.click(); // go from day to month
    await elements.monthSelect.click(); // go from month to year
    await page.getByText(year).click(); // select and go to month selection
    await elements.selectedMonth.nth(Number(month) - 1).click(); // select month and go to day selection
    await elements.selectedDay.click(); // select day
    await page.pause();

    const dateInputs = await elements.deliveryDateInputs

    for (let i = 0; i < expectedList.length; i++) {
        expect(await dateInputs.nth(i).inputValue()).toEqual(expectedList[i]);
    }
});