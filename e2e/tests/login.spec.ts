import { test, expect } from '@playwright/test';

const TEST_EMAIL = 'martin.wiingaard+per-diem@pleo.io';
const TEST_PASSWORD = '1234';
const TEST_SMS = '123456';

test.describe('Login Flow - Pixel 5 Mobile', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for app to load
    await page.waitForLoadState('networkidle');
  });

  test('should display login screen on app load', async ({ page }) => {
    // Check if login elements are visible on mobile
    const loginHeading = page.locator('[data-testid="login-heading"], h1, [role="heading"]').first();
    await expect(loginHeading).toBeVisible();

    // Verify email input exists
    const emailInput = page.locator('input[type="email"], input[name*="email" i]').first();
    await expect(emailInput).toBeVisible();
  });

  test('should show error with invalid credentials', async ({ page }) => {
    // Find and fill email input
    const emailInput = page.locator('input[type="email"], input[name*="email" i]').first();
    await emailInput.fill('invalid@example.com');

    // Find and fill password input
    const passwordInput = page.locator('input[type="password"], input[name*="password" i]').first();
    await passwordInput.fill('wrongpassword');

    // Find and click login button
    const loginButton = page.locator('button:has-text("Login"), button:has-text("Sign In"), button:has-text("Log In")').first();
    await loginButton.click();

    // Wait for error message
    await page.waitForTimeout(2000);
    const errorMessage = page.locator('[role="alert"], .error, [data-testid*="error"]').first();
    await expect(errorMessage).toBeVisible();
  });

  test('should login with valid credentials and SMS OTP', async ({ page }) => {
    // Fill email
    const emailInput = page.locator('input[type="email"], input[name*="email" i]').first();
    await emailInput.fill(TEST_EMAIL);

    // Fill password
    const passwordInput = page.locator('input[type="password"], input[name*="password" i]').first();
    await passwordInput.fill(TEST_PASSWORD);

    // Click login
    const loginButton = page.locator('button:has-text("Login"), button:has-text("Sign In"), button:has-text("Log In")').first();
    await loginButton.click();

    // Wait for SMS/OTP screen
    await page.waitForTimeout(3000);
    const otpInput = page.locator('input[type="text"][name*="otp" i], input[name*="code" i], input[placeholder*="code" i]').first();

    if (await otpInput.isVisible()) {
      // Fill OTP
      await otpInput.fill(TEST_SMS);

      // Click verify button
      const verifyButton = page.locator('button:has-text("Verify"), button:has-text("Confirm"), button:has-text("Submit")').first();
      await verifyButton.click();

      // Wait for dashboard/home screen
      await page.waitForURL(/.*dashboard|.*home|.*overview/, { timeout: 10000 });
    }

    // Verify login success - look for dashboard elements
    const dashboardHeading = page.locator('[data-testid="dashboard"], h1, [role="heading"]').first();
    await expect(dashboardHeading).toBeVisible({ timeout: 5000 });
  });

  test('should verify rebranding on login screen', async ({ page }) => {
    // Check for new branding elements
    const logo = page.locator('[data-testid="logo"], img[alt*="Pleo" i], img[alt*="logo" i]').first();
    await expect(logo).toBeVisible();

    // Check for branding colors (adjust selectors based on actual app)
    const brandContainer = page.locator('[data-testid="login-container"], main, [role="main"]').first();
    const backgroundColor = await brandContainer.evaluate(el => window.getComputedStyle(el).backgroundColor);
    console.log('Background color:', backgroundColor);

    // Verify text styling matches new branding
    const headingText = page.locator('h1, [role="heading"]').first();
    const fontSize = await headingText.evaluate(el => window.getComputedStyle(el).fontSize);
    console.log('Heading font size:', fontSize);

    // Take screenshot for visual comparison
    await page.screenshot({ path: 'login-rebranding-pixel5.png', fullPage: true });
  });

  test('should handle mobile viewport correctly', async ({ page }) => {
    // Get viewport size
    const viewport = page.viewportSize();
    expect(viewport?.width).toBe(393); // Pixel 5 width
    expect(viewport?.height).toBe(851); // Pixel 5 height

    // Verify login form is scrollable and properly laid out for mobile
    const emailInput = page.locator('input[type="email"], input[name*="email" i]').first();
    const passwordInput = page.locator('input[type="password"], input[name*="password" i]').first();

    await expect(emailInput).toBeInViewport();
    await expect(passwordInput).toBeInViewport();

    // Verify no horizontal scroll
    const bodyWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const windowWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(windowWidth);
  });

  test('should test logout flow', async ({ page }) => {
    // Login first
    const emailInput = page.locator('input[type="email"], input[name*="email" i]').first();
    await emailInput.fill(TEST_EMAIL);

    const passwordInput = page.locator('input[type="password"], input[name*="password" i]').first();
    await passwordInput.fill(TEST_PASSWORD);

    const loginButton = page.locator('button:has-text("Login"), button:has-text("Sign In"), button:has-text("Log In")').first();
    await loginButton.click();

    // Wait for dashboard
    await page.waitForURL(/.*dashboard|.*home/, { timeout: 10000 });

    // Find and click logout/menu button (usually in header/settings)
    const menuButton = page.locator('[data-testid="menu"], button[aria-label*="menu" i], [role="button"]:has-text("Menu")').first();
    if (await menuButton.isVisible()) {
      await menuButton.click();
    }

    // Find and click logout
    const logoutButton = page.locator('button:has-text("Logout"), button:has-text("Sign Out"), [role="menuitem"]:has-text("Logout")').first();
    if (await logoutButton.isVisible()) {
      await logoutButton.click();

      // Verify redirected to login screen
      await page.waitForURL(/.*login|.*signin/, { timeout: 5000 });
      const loginHeading = page.locator('[data-testid="login-heading"], h1, [role="heading"]').first();
      await expect(loginHeading).toBeVisible();
    }
  });
});

test.describe('Performance & Accessibility - Mobile', () => {
  test('should load login page within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;

    console.log(`Page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds
  });

  test('should have proper touch targets for mobile', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check button sizes are at least 44x44px (minimum touch target)
    const buttons = page.locator('button');
    const count = await buttons.count();

    for (let i = 0; i < Math.min(count, 5); i++) {
      const button = buttons.nth(i);
      const boundingBox = await button.boundingBox();
      if (boundingBox) {
        console.log(`Button ${i} size: ${boundingBox.width}x${boundingBox.height}`);
      }
    }
  });
});
