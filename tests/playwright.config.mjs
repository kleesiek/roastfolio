// Layout and scroll tests for the website, in WebKit (the engine of Safari on iPhone and Mac).
// Run: cd tests && npm ci && npx playwright install webkit && npx playwright test
import { defineConfig, devices } from '@playwright/test';

const port = process.env.PORT || 8766;  // another port lets a second checkout test at the same time

const phones = ['iPhone SE', 'iPhone SE (3rd gen)', 'iPhone 12 Mini', 'iPhone 15', 'iPhone 16e', 'iPhone Air', 'iPhone 17 Pro', 'iPhone 17 Pro Max'];
const screens = [
  ['iPad Mini', devices['iPad Mini']],
  ['Laptop 1280x800', { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } }],
  ['Desktop 1920x1080', { ...devices['Desktop Safari'], viewport: { width: 1920, height: 1080 } }],
];

export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  // The swipe tests imitate a finger in animation frames. On a busy machine a frame can arrive late, more than the
  // page's 90 ms rest time, and the page rightly treats that as a stop. A retry tells that apart from a real fault,
  // and the report marks such a test as flaky.
  retries: 2,
  // Fail fast with a readable report instead of hanging: 10 minutes for everything, 30 s per test, stop after 10 failures.
  globalTimeout: 10 * 60 * 1000,
  timeout: 30 * 1000,
  maxFailures: process.env.CI ? 10 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure' },
  projects: [
    ...phones.map(name => ({ name, use: { ...devices[name] } })),
    ...screens.map(([name, use]) => ({ name, use })),
  ],
  webServer: {
    command: `cd .. && python3 build.py && python3 tools/serve.py public ${port}`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !process.env.CI,
    stderr: 'ignore',
  },
});
