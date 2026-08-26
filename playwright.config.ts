import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results.json' }],
    ['junit', { outputFile: 'junit.xml' }],
  ],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:8081',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'pixel5-mobile',
      use: {
        ...devices['Pixel 5'],
        baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:8081',
      },
    },
    {
      name: 'iphone12-mobile',
      use: {
        ...devices['iPhone 12'],
        baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:8081',
      },
    },
  ],

  webServer: process.env.SKIP_SERVER
    ? undefined
    : {
        command: 'echo "Start your Expo Web server manually with: pnpm start"',
        url: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:8081',
        reuseExistingServer: !process.env.CI,
        timeout: 120 * 1000,
      },
});
