// Checklist 2: the parts of the site that do something when you use them.
import { expect, pagesWith, test } from './robot';

test('a project opens in the same tab, and Back returns to the home page', async ({ page, context }) => {
  await page.goto('/');
  const project = page.locator('#work a[href^="/work/"]').first();
  const address = await project.getAttribute('href');

  await project.click();
  await expect(page).toHaveURL(address!);
  expect(context.pages(), 'open tabs').toHaveLength(1);
  await page.goBack();
  await expect(page).toHaveURL('/');
});

test('the drawing in the hero moves, rests out of sight, and stands still for reduced motion', async ({ page, isMobile }) => {
  await page.goto('/');
  const drawing = page.locator('[data-hero-figure]');
  if (isMobile) {
    // A phone has no room beside the text, so the drawing is left out there.
    await expect(drawing).toBeHidden();
    return;
  }
  await expect(drawing).toBeVisible();
  const moving = () =>
    drawing.evaluate(
      (element) => element.getAnimations({ subtree: true }).filter((part) => part.playState === 'running').length,
    );
  await expect.poll(moving, { message: 'moving parts in sight' }).toBeGreaterThan(0);

  // Scrolled out of sight, every part stops; back in sight, it goes on.
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect.poll(moving, { message: 'moving parts out of sight' }).toBe(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(moving, { message: 'moving parts in sight again' }).toBeGreaterThan(0);

  // Reduced motion: nothing moves, and the finished drawing is there.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await drawing.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(drawing.locator('.card').first()).toHaveCSS('opacity', '1');
  await expect(drawing.locator('.still')).toBeVisible();
});

test('the theme button switches the colours, and the choice is remembered', async ({ page }) => {
  await page.goto('/');
  const root = page.locator('html');
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await expect(root).toHaveAttribute('data-theme', 'light');
  const lightBackground = await background();

  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect.poll(background).not.toBe(lightBackground);

  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await page.goto('/work');
  await expect(root).toHaveAttribute('data-theme', 'dark');
});

test('the menu opens, finds a project and takes you there', async ({ page, context, isMobile }) => {
  await page.goto('/');
  const menu = page.locator('dialog');
  const open = () => (isMobile ? page.getByRole('button', { name: 'Open menu' }).tap() : page.keyboard.press('Control+K'));

  await open();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();

  // Search for the first project by its name and press Enter.
  const project = menu.locator('[data-href^="/work/"]').first();
  const address = await project.getAttribute('data-href');
  const name = await project.locator('.option-label').textContent();
  await open();
  await page.keyboard.type(name!.trim());
  await expect(project).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(address!);
  expect(context.pages(), 'open tabs').toHaveLength(1);

  // The menu is on every page. The other pages of the site open the same way.
  // Wait for the project page to load first, as a person would: a robot can
  // press Ctrl+K before the menu's script has even started.
  await page.waitForLoadState();
  await expect(menu).toBeHidden();
  await open();
  await page.keyboard.type('all work');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/work');
});

test('the category buttons show the right number of projects', async ({ page }) => {
  await page.goto('/work');
  const buttons = await page.locator('.filters label').all();
  expect(buttons.length).toBeGreaterThan(1);
  for (const button of buttons) {
    const promised = Number(await button.locator('.count').textContent());
    await button.click();
    await expect(page.locator('.rows .row').filter({ visible: true })).toHaveCount(promised);
  }
});

for (const address of pagesWith(' data-video')) {
  test(`the video on ${address} plays`, async ({ page }) => {
    await page.goto(address);
    const button = page.locator('[data-video]');
    const [minutes, seconds] = (await button.locator('.length').innerText()).split(':').map(Number);
    await button.click();

    const video = page.locator('video');
    const time = () => video.evaluate((element: HTMLVideoElement) => element.currentTime);
    await expect.poll(time, { message: 'seconds played' }).toBeGreaterThan(0.3);

    // The button says how long the video is. It should be right, give or take a second.
    const duration = await video.evaluate((element: HTMLVideoElement) => element.duration);
    expect(Math.abs(duration - (minutes * 60 + seconds))).toBeLessThanOrEqual(1);
  });
}

for (const address of pagesWith(' data-copy=')) {
  test(`the copy buttons on ${address} copy the right text`, async ({ page }) => {
    // A pretend clipboard, so running the tests never replaces what you have copied.
    await page.addInitScript(() => {
      const writeText = async (text: string) => void (document.documentElement.dataset.clipboard = text);
      Object.defineProperty(navigator, 'clipboard', { value: { writeText } });
    });
    await page.goto(address);

    for (const button of await page.locator('[data-copy]').all()) {
      const { copy, copyMessage } = await button.evaluate((element) => ({ ...(element as HTMLElement).dataset }));
      await button.click();
      await expect(page.locator('html')).toHaveAttribute('data-clipboard', copy!);
      await expect(page.getByRole('status')).toHaveText(copyMessage!);
    }
  });
}
