# Playwright Mobile E2E Tests - Setup Guide

This directory contains comprehensive Playwright tests for the Pleo mobile app with **Pixel 5 mobile device emulation**.

## Overview

- **Framework**: Playwright 1.48+
- **Device Emulation**: Pixel 5 (393x851) & iPhone 12
- **Test Scope**: Login flow, authentication, rebranding verification
- **Credentials**: Test account with SMS/OTP support

---

## Prerequisites

1. **Node.js** >= 22.x (per pleo-mobile package.json)
2. **pnpm** >= 9.12.1
3. **Playwright** (will be installed via npm)

## Installation

### Step 1: Install Playwright and dependencies

```bash
# From the pleo-mobile repository root
pnpm install @playwright/test

# Or if running in this .github repo, add to package.json and install
npm install --save-dev @playwright/test dotenv
```

### Step 2: Copy test files to your project

Copy the following files to your `pleo-mobile` repository:

```bash
# From .github/
cp playwright.config.ts ../pleo-mobile/
cp -r e2e ../pleo-mobile/
```

### Step 3: Configure environment

```bash
# Copy env template
cp e2e/.env.example e2e/.env

# Edit e2e/.env and set your base URL
# PLAYWRIGHT_BASE_URL=http://localhost:8081  (for local dev)
# PLAYWRIGHT_BASE_URL=https://staging.pleo.io (for staging)
```

---

## Running the App

### Option 1: Expo Web (Recommended for Playwright)

```bash
# In pleo-mobile repository
pnpm run start

# This will start:
# - BFF backend server
# - Expo dev server on http://localhost:8081 (or similar)

# When Expo starts, choose option 'w' to run on web
# You'll see a URL like: http://localhost:19000 or a tunnel URL
```

### Option 2: Use a specific environment

```bash
# For staging
pnpm config:staging
pnpm start

# Then set PLAYWRIGHT_BASE_URL in e2e/.env to staging URL
```

---

## Running Tests

### Run all tests with Pixel 5 emulation

```bash
pnpm exec playwright test
```

### Run only login tests

```bash
pnpm exec playwright test e2e/tests/login.spec.ts
```

### Run tests on specific device

```bash
# Pixel 5 only
pnpm exec playwright test --project=pixel5-mobile

# iPhone 12 only
pnpm exec playwright test --project=iphone12-mobile
```

### Run tests in headed mode (see browser)

```bash
pnpm exec playwright test --headed
```

### Run tests in headed + debug mode

```bash
pnpm exec playwright test --headed --debug
```

### Run with verbose output

```bash
pnpm exec playwright test --verbose
```

---

## Test Files

### `login.spec.ts`

Comprehensive login flow tests covering:

1. **Display login screen** - Verify UI elements on mobile
2. **Invalid credentials** - Test error handling
3. **Valid login with OTP** - Full authentication flow
4. **Rebranding verification** - Check new branding colors, logos, fonts
5. **Mobile viewport** - Ensure responsive design (no horizontal scroll)
6. **Logout flow** - Test session termination
7. **Performance** - Load time under 5 seconds
8. **Accessibility** - Touch target sizes (44x44px minimum)

---

## Test Credentials

```
Email:    martin.wiingaard+per-diem@pleo.io
Password: 1234
SMS/OTP:  123456
```

⚠️ **Security Note**: Keep `.env` file secure and never commit credentials to git. Add to `.gitignore`:

```bash
echo "e2e/.env" >> .gitignore
```

---

## Test Results & Reports

After running tests, check:

- **HTML Report**: `playwright-report/index.html` (open in browser)
- **JSON Results**: `test-results.json`
- **JUnit XML**: `junit.xml` (for CI/CD integration)
- **Screenshots**: Saved on failure in test-results directory
- **Videos**: Saved for failed tests on mobile emulation

### View HTML Report

```bash
pnpm exec playwright show-report
```

---

## Debugging

### Debug mode with Playwright Inspector

```bash
pnpm exec playwright test --debug

# Inspector opens - use step through, breakpoints, console
```

### Print selectors

```bash
pnpm exec playwright codegen http://localhost:8081

# Playwright Inspector records your clicks and generates selectors
```

### Check mobile viewport

```bash
# Pixel 5: 393x851
# iPhone 12: 390x844
```

---

## Extending Tests

### Add a new test

```typescript
test('should verify new feature on mobile', async ({ page }) => {
  await page.goto('/');
  // Test code here
  await expect(page.locator('selector')).toBeVisible();
});
```

### Add a new device

Edit `playwright.config.ts`:

```typescript
projects: [
  {
    name: 'pixel5-mobile',
    use: { ...devices['Pixel 5'] },
  },
  {
    name: 'iphone12-mobile',
    use: { ...devices['iPhone 12'] },
  },
  {
    name: 'pixel7-mobile',  // Add new device
    use: { ...devices['Pixel 7'] },
  },
],
```

---

## Common Issues

### ❌ "Target page, context or browser has been closed"

**Solution**: Ensure Expo Web server is running on the correct port.

```bash
pnpm run start
# Wait for it to fully start before running tests
```

### ❌ Tests fail on OTP/SMS step

**Solution**: The OTP input selector might differ. Update in `login.spec.ts`:

```typescript
const otpInput = page.locator('input[name*="otp" i], input[name*="verification"]');
```

### ❌ Mobile viewport not detected

**Solution**: Ensure `playwright.config.ts` includes device configuration:

```typescript
use: { ...devices['Pixel 5'] }
```

### ❌ Selector not found

**Solution**: Use Playwright Inspector to identify correct selectors:

```bash
pnpm exec playwright codegen http://localhost:8081
```

---

## CI/CD Integration

### GitHub Actions Example

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
          cache: 'pnpm'
      
      - run: pnpm install
      - run: pnpm run start &
      - run: sleep 5
      - run: pnpm exec playwright test
      
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Playwright Mobile Testing](https://playwright.dev/docs/mobile)
- [Playwright Debugging](https://playwright.dev/docs/debug)
- [Device List](https://playwright.dev/docs/api/class-browsertype#browser-type-launch-persistent-context)

---

## Next Steps

1. ✅ Install Playwright in `pleo-mobile` repo
2. ✅ Copy test files to `e2e/` directory
3. ✅ Create `.env` file with credentials
4. ✅ Start Expo Web with `pnpm run start`
5. ✅ Run `pnpm exec playwright test --headed` to see tests run
6. ✅ Review rebranding changes in `login-rebranding-pixel5.png`

---

## Support

For issues or questions:
- Check Playwright docs: https://playwright.dev
- Review test selectors with Inspector: `pnpm exec playwright codegen`
- Verify Expo Web is running: http://localhost:8081 or shown URL
