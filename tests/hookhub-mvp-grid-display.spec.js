const { test, expect } = require('@playwright/test');
const { testData } = require('./data/test-data');

/**
 * HookHub MVP - Grid Display Tests
 * 
 * This test suite validates the core functionality of HookHub:
 * - Displaying Claude hooks (MCP servers) in a grid layout
 * - Each hook card shows: name, category, description, and GitHub repo link
 * - Responsive design and proper layout behavior
 * 
 * MVP Focus: Display functionality only (no CRUD operations)
 */

test.beforeEach(async ({ page }) => {
    // Navigate to the HookHub main page
    await page.goto(testData.hookhub.baseUrl);
});

test.describe('HookHub - Main Page Grid Display', () => {

    test('should load the main page and display hooks grid', async ({ page }) => {
        // Verify page title
        await expect(page).toHaveTitle(/HookHub/);
        
        // Check for main heading
        await expect(page.locator('h1')).toContainText('HookHub');
        
        // Verify hooks grid container exists
        const hooksGrid = page.locator('[data-testid="hooks-grid"], .hooks-grid, .grid');
        await expect(hooksGrid).toBeVisible();
        
        // Verify at least one hook card is displayed
        const hookCards = page.locator('[data-testid="hook-card"], .hook-card, .card');
        await expect(hookCards.first()).toBeVisible();
        
        // Verify multiple hooks are loaded
        const hookCount = await hookCards.count();
        expect(hookCount).toBeGreaterThan(0);
    });

    test('should display complete hook card information', async ({ page }) => {
        const firstHookCard = page.locator('[data-testid="hook-card"], .hook-card, .card').first();
        
        // Verify hook name is displayed
        await expect(firstHookCard.locator('[data-testid="hook-name"], .hook-name, h3, h2')).toBeVisible();
        
        // Verify hook category is displayed
        await expect(firstHookCard.locator('[data-testid="hook-category"], .hook-category, .category, .tag')).toBeVisible();
        
        // Verify hook description is displayed
        await expect(firstHookCard.locator('[data-testid="hook-description"], .hook-description, .description, p')).toBeVisible();
        
        // Verify GitHub repo link is present and clickable
        const repoLink = firstHookCard.locator('[data-testid="hook-repo-link"], .hook-repo-link, a[href*="github"]');
        await expect(repoLink).toBeVisible();
        await expect(repoLink).toHaveAttribute('href', /github\.com/);
    });

    test('should display hooks in a responsive grid layout', async ({ page }) => {
        const hooksGrid = page.locator('[data-testid="hooks-grid"], .hooks-grid, .grid');
        
        // Verify grid is displayed
        await expect(hooksGrid).toBeVisible();
        
        // Check grid CSS properties for responsive layout
        const gridStyles = await hooksGrid.evaluate((element) => {
            const computedStyle = window.getComputedStyle(element);
            return {
                display: computedStyle.display,
                gridTemplateColumns: computedStyle.gridTemplateColumns,
                gap: computedStyle.gap
            };
        });
        
        // Verify it's using grid or flexbox layout
        expect(['grid', 'flex', 'block']).toContain(gridStyles.display);
        
        // Test different viewport sizes
        await page.setViewportSize({ width: 1200, height: 800 });
        await expect(hooksGrid).toBeVisible();
        
        await page.setViewportSize({ width: 768, height: 1024 });
        await expect(hooksGrid).toBeVisible();
        
        await page.setViewportSize({ width: 375, height: 667 });
        await expect(hooksGrid).toBeVisible();
    });

    test('should have valid and accessible GitHub repository links', async ({ page }) => {
        const repoLinks = page.locator('[data-testid="hook-repo-link"], .hook-repo-link, a[href*="github"]');
        
        // Verify at least one repo link exists
        await expect(repoLinks.first()).toBeVisible();
        
        // Check that links have proper href attributes
        const linkCount = await repoLinks.count();
        for (let i = 0; i < Math.min(linkCount, 3); i++) {
            const href = await repoLinks.nth(i).getAttribute('href');
            expect(href).toMatch(/github\.com/);
        }
        
        // Verify links open in new tab (optional but good UX)
        const firstLink = repoLinks.first();
        const targetAttribute = await firstLink.getAttribute('target');
        expect(targetAttribute).toBe('_blank');
    });
});

test.describe('HookHub - Hook Information Accuracy', () => {

    test('should display sample hooks with correct information', async ({ page }) => {
        // Wait for hooks to load
        await page.waitForSelector('[data-testid="hook-card"], .hook-card, .card');
        
        const hookCards = page.locator('[data-testid="hook-card"], .hook-card, .card');
        const hookCount = await hookCards.count();
        
        // Verify we have hooks displayed
        expect(hookCount).toBeGreaterThan(0);
        
        // Check first few hooks for required information
        for (let i = 0; i < Math.min(hookCount, 3); i++) {
            const card = hookCards.nth(i);
            
            // Verify all required elements are present
            await expect(card.locator('[data-testid="hook-name"], .hook-name, h3, h2')).toBeVisible();
            await expect(card.locator('[data-testid="hook-category"], .hook-category, .category, .tag')).toBeVisible();
            await expect(card.locator('[data-testid="hook-description"], .hook-description, .description, p')).toBeVisible();
            await expect(card.locator('[data-testid="hook-repo-link"], .hook-repo-link, a[href*="github"]')).toBeVisible();
        }
    });

    test('should show meaningful category badges/tags', async ({ page }) => {
        const categoryElements = page.locator('[data-testid="hook-category"], .hook-category, .category, .tag');
        
        if (await categoryElements.count() > 0) {
            // Verify categories have meaningful text content
            const firstCategory = categoryElements.first();
            const categoryText = await firstCategory.textContent();
            expect(categoryText?.trim()).toBeTruthy();
            expect(categoryText?.length).toBeGreaterThan(1);
        }
    });
});

test.describe('HookHub - Accessibility and UX', () => {

    test('should have proper page structure and semantic HTML', async ({ page }) => {
        // Check for main heading
        await expect(page.locator('h1')).toBeVisible();
        
        // Check for proper navigation or main landmark
        await expect(page.locator('main, [role="main"], nav, [role="navigation"]')).toBeVisible();
        
        // Verify hook cards have proper semantic structure
        const hookCards = page.locator('[data-testid="hook-card"], .hook-card, .card');
        if (await hookCards.count() > 0) {
            const firstCard = hookCards.first();
            
            // Check for heading structure within cards
            const cardHeading = firstCard.locator('h2, h3, h4');
            await expect(cardHeading).toBeVisible();
        }
    });

    test('should have hover states and interactive feedback', async ({ page }) => {
        const firstHookCard = page.locator('[data-testid="hook-card"], .hook-card, .card').first();
        const repoLink = firstHookCard.locator('[data-testid="hook-repo-link"], .hook-repo-link, a[href*="github"]');
        
        // Hover over the hook card
        await firstHookCard.hover();
        
        // Verify visual feedback (color change, shadow, etc.)
        const cardStyles = await firstHookCard.evaluate((element) => {
            const computedStyle = window.getComputedStyle(element);
            return {
                transform: computedStyle.transform,
                boxShadow: computedStyle.boxShadow,
                cursor: computedStyle.cursor
            };
        });
        
        // At minimum, cursor should change on interactive elements
        expect(cardStyles.cursor).toBe('pointer');
        
        // Hover over the repo link
        await repoLink.hover();
        const linkStyles = await repoLink.evaluate((element) => {
            return window.getComputedStyle(element).cursor;
        });
        expect(linkStyles).toBe('pointer');
    });
});

test.describe('HookHub - Error Handling', () => {

    test('should handle empty state gracefully', async ({ page }) => {
        // This test would ideally mock an empty response
        // For now, we verify the page doesn't crash
        
        // Page should load without JavaScript errors
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        
        await page.reload();
        
        // Wait a bit for any errors to surface
        await page.waitForTimeout(2000);
        
        // No page errors should have occurred
        expect(errors.length).toBe(0);
        
        // Even with no hooks, page structure should remain
        await expect(page.locator('h1')).toBeVisible();
    });
});

test.afterEach(async ({ page }) => {
    // Clean up any test artifacts
    await page.close();
});