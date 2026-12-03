import { defineConfig, devices } from '@playwright/test';

const host = '::1';
const port = 5178;
const baseURL = `http://[${host}]:${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  outputDir: 'test-results',
  reporter: [
    ['list'],
    ['json', { outputFile: 'docs/checks/playwright-report.json' }],
  ],
  use: {
    baseURL,
    viewport: { width: 1280, height: 900 },
    locale: 'zh-CN',
    trace: 'off',
    screenshot: 'off',
    video: { mode: 'off', size: { width: 960, height: 600 } },
  },
  webServer: {
    command: `npm run dev -- --host ${host} --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
