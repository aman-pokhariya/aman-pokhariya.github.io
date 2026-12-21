// Checklist 1: every page opens, fits the screen, and links to things that exist.
import { profile } from '../src/data/profile';
import { expect, pages, test } from './robot';

for (const address of pages) {
  test(`${address} opens, with all its pictures, and fits the screen`, async ({ page }) => {
    const response = await page.goto(address);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(new RegExp(profile.name));

    // Pictures further down normally wait until you scroll to them. Load them all now.
    const brokenPictures = await page.locator('img').evaluateAll(async (images) => {
      const broken: string[] = [];
      for (const image of images as HTMLImageElement[]) {
        image.loading = 'eager';
        await image.decode().catch(() => broken.push(image.currentSrc || image.src));
      }
      return broken;
    });
    expect(brokenPictures, 'pictures that did not load').toEqual([]);

    // If anything is wider than the screen, the whole page can be pushed sideways.
    const widest = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(widest, 'width of the page in pixels').toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  });
}

// The rest reads the HTML, which is the same on every screen, so once is enough.
test.describe('links', () => {
  test.skip(({ isMobile }) => isMobile, 'The same on a phone');

  test('every link inside the site leads to a page and a section that exist', async ({ page, request }) => {
    const ids = new Map<string, string[]>();
    const links: { from: string; to: string }[] = [];
    for (const address of pages) {
      await page.goto(address);
      ids.set(address, await page.locator('[id]').evaluateAll((elements) => elements.map((element) => element.id)));
      const found = await page
        .locator('a[href], [data-href]') // [data-href] is an option in the command menu
        .evaluateAll((elements) =>
          elements
            .map((element) => new URL(element.getAttribute('href') ?? element.getAttribute('data-href')!, location.href))
            .filter((url) => url.origin === location.origin)
            .map((url) => url.pathname + url.hash),
        );
      links.push(...found.map((to) => ({ from: address, to })));
    }

    const dead: string[] = [];
    const answers = new Map<string, boolean>();
    for (const { from, to } of links) {
      const [path, section] = to.split('#');
      if (!answers.has(path)) answers.set(path, (await request.head(path)).ok());
      const works = answers.get(path) && (!section || ids.get(path)?.includes(section));
      if (!works) dead.push(`${to} (on ${from})`);
    }
    expect(links.length).toBeGreaterThan(pages.length);
    expect(dead, 'links that lead nowhere').toEqual([]);
  });

  test('other websites, demos and files open in a new tab, and the pages of this site do not', async ({ page }) => {
    for (const address of pages) {
      await page.goto(address);
      const wrong = await page.locator('a[href]:not([data-video])').evaluateAll((elements) =>
        (elements as HTMLAnchorElement[])
          .filter((link) => {
            const otherWebsite = link.protocol.startsWith('http') && link.origin !== location.origin;
            const demoOrFile = /^\/demos\/.|\.pdf$/.test(link.pathname) && link.origin === location.origin;
            const shouldBeNew = otherWebsite || demoOrFile;
            const isNew =
              link.target === '_blank' &&
              link.relList.contains('noopener') &&
              Boolean(link.textContent?.includes('(opens in a new tab)'));
            return shouldBeNew ? !isNew : link.target !== '';
          })
          .map((link) => link.outerHTML.slice(0, 120)),
      );
      expect(wrong, `links on ${address} that open in the wrong place`).toEqual([]);
    }
  });

  test('every page has a picture for link previews', async ({ page, request }) => {
    for (const address of pages) {
      await page.goto(address);
      const picture = await page.locator('meta[property="og:image"]').getAttribute('content');
      const answer = await request.head(new URL(picture ?? '').pathname);
      expect(answer.headers()['content-type'], `preview picture of ${address}`).toMatch(/^image\//);
    }
  });

  test('an unknown address shows the "not found" page', async ({ request }) => {
    const answer = await request.get('/this-page-does-not-exist');
    expect(answer.status()).toBe(404);
    expect(await answer.text()).toContain('This page doesn’t exist.');
  });

  test('the résumé is a real PDF', async ({ request }) => {
    test.skip(!profile.resume, 'No résumé in profile.ts');
    const answer = await request.get(profile.resume ?? '');
    expect(answer.status()).toBe(200);
    expect((await answer.body()).subarray(0, 5).toString()).toBe('%PDF-');
  });
});
