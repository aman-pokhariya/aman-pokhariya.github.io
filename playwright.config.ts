// The automatic tests. A robot opens the finished site in a real browser and goes
// through the checklists in tests/.
//
//   npm test                    builds the site, then runs every test
//   npx playwright test --ui    runs them in a window where you can watch
//
// GitHub runs them too, on every push, before anything is published (see
// .github/workflows/deploy.yml).
import { defineConfig } from '@playwright/test';

const ADDRESS = 'http://127.0.0.1:4177';
const onGitHub = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'tests',
  // Several browsers at once. More than four only made a laptop slower; GitHub's
  // computer picks its own number.
  fullyParallel: true,
  workers: onGitHub ? undefined : 4,
  // `test.only` is handy while writing a test, but on GitHub it would quietly
  // skip all the others.
  forbidOnly: onGitHub,
  // One slow moment on GitHub's computer shouldn't hold back a good site.
  retries: onGitHub ? 1 : 0,
  reporter: onGitHub ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',

  use: {
    baseURL: ADDRESS,
    // Edge is already there on Windows and on GitHub's computers, so no extra
    // browser has to be downloaded. Use 'chrome' if you only have Chrome.
    channel: 'msedge',
    // A picture of the moment something went wrong, saved in test-results/.
    screenshot: 'only-on-failure',
  },

  // Every test runs twice: on a laptop and on a phone.
  projects: [
    { name: 'laptop', use: { viewport: { width: 1280, height: 800 } } },
    {
      name: 'phone',
      use: { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    },
  ],

  // Playwright starts this before the tests and stops it afterwards.
  webServer: { command: `node tests/server.mjs ${new URL(ADDRESS).port}`, url: ADDRESS },
});
