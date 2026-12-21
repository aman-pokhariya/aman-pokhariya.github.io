// What all the tests share: the list of pages, and two house rules for the robot.
import { test as base, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

const site = new URL('../dist/', import.meta.url);

/** The HTML of a finished page, like html('/work/campusswap'). */
const html = (address: string) =>
  readFileSync(new URL(address === '/' ? 'index.html' : `${address.slice(1)}.html`, site), 'utf8');

/**
 * Every page of the site: "/", "/404", "/work", "/work/campusswap"... They're read
 * from dist/, so a new project is tested without adding it here. The old practice
 * pages in demos/ are left out.
 */
export const pages = readdirSync(site, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('.html') && !file.startsWith('demos/'))
  .map((file) => (file === 'index.html' ? '/' : `/${file.replace(/\.html$/, '')}`))
  .sort();

/** The pages whose HTML contains a piece of text, like pagesWith(' data-video'). */
export const pagesWith = (text: string) => pages.filter((address) => html(address).includes(text));

// A known problem, waiting for its fix: when the stylesheet arrives late, the
// browser skips the cross-fade between pages and reports that as an error. Delete
// this line once the fix is in, so the robot watches for it again.
const KNOWN_PROBLEM = 'ViewTransition opt-in disabled';

export const test = base.extend<{ houseRules: void }>({
  houseRules: [
    async ({ context, baseURL }, use) => {
      // 1. Stay at home. Other websites get replaced by an empty page, so a test
      //    never depends on LinkedIn or GitHub being online.
      await context.route(
        (url) => url.origin !== baseURL,
        (route) => route.fulfill({ contentType: 'text/html', body: '' }),
      );

      // 2. No errors. Anything that shows up in red in the browser's console during
      //    a test makes it fail, even if the page looks fine.
      const errors: string[] = [];
      const note = (error: string) => {
        if (!error.includes(KNOWN_PROBLEM)) errors.push(error);
      };
      context.on('weberror', (error) => note(error.error().message));
      context.on('console', (message) => {
        const fromThisSite = message.location().url.startsWith(baseURL ?? '');
        if (message.type() === 'error' && fromThisSite) note(message.text());
      });

      await use();
      expect(errors, 'errors in the console').toEqual([]);
    },
    { auto: true }, // around every test, without asking for it
  ],
});

export { expect };
