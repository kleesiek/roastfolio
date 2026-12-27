// "Back to top" at the bottom of every page: one smooth flight up, nothing caught on the way, focus at the top.
import { test, expect } from '@playwright/test';

const pages = ['/', '/help', '/privacy', '/legal'];
// To the end of the page the way a visitor gets there: on the home page through the glass section, where free
// scrolling begins (a jump straight from the top would land under strict snapping and be pulled back).
const toBottom = async page => {
  // (Only where the pinned screens run: with Reduce Motion the page never snaps.)
  if (await page.locator('html.js .light').count()) {
    await page.locator('.light').evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
    await expect(page.locator('html')).toHaveClass(/\bfree\b/);
  }
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => Math.round(scrollY + innerHeight - document.documentElement.scrollHeight))).toBeGreaterThanOrEqual(-1);
};

for (const path of pages) {
  test(`${path}: the link sits at the bottom and brings you back to the top`, async ({ page }) => {
    await page.goto(path);
    await toBottom(page);
    const link = page.locator('footer .totop');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '#top');
    await expect(link).toHaveText('Back to top');
    // Big enough to tap.
    const size = await link.boundingBox();
    expect(size.height).toBeGreaterThanOrEqual(44);
    await link.click();
    await expect.poll(() => page.evaluate(() => Math.round(scrollY)), { timeout: 4000 }).toBe(0);
    await expect(page.locator('header.top')).toBeInViewport();
  });
}

test('home: the flight is one smooth glide, and no app screen fades in on the way', async ({ page }) => {
  await page.goto('/');
  await toBottom(page);
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    window.f = { ys: [], ts: [], snapping: 0, on: 0, asked: [] };
    const scrollTo = window.scrollTo.bind(window);
    window.scrollTo = (...args) => { f.asked.push(args[0]); return scrollTo(...args); };
    addEventListener('scroll', () => {
      f.ys.push(scrollY); f.ts.push(performance.now());
      if (getComputedStyle(document.documentElement).scrollSnapType !== 'none') f.snapping++;
    }, { passive: true });
    new MutationObserver(list => list.forEach(m => { if (m.target.classList.contains('on')) f.on++; }))
      .observe(document.querySelector('.screens'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  const start = await page.evaluate(() => scrollY);
  await page.locator('footer .totop').click();
  await expect.poll(() => page.evaluate(() => Math.round(scrollY)), { timeout: 4000 }).toBe(0);
  await page.waitForTimeout(300);
  const { ys, snapping, on, asked } = await page.evaluate(() => f);
  // Snapping is off for the whole flight (checked at every step; on a big screen the flight is too quick to watch).
  expect(snapping, 'snapping was on during the flight').toBe(0);
  // Animated, not a jump: the page asks the browser for one smooth glide to the top. (How many frames the glide
  // gets depends on the machine, so the frames are not counted.) And on the way it only ever goes up.
  expect(asked).toEqual([{ top: 0, behavior: 'smooth' }]);
  for (let i = 1; i < ys.length; i++) expect(ys[i], `turned back down at step ${i}`).toBeLessThanOrEqual(ys[i - 1] + 1);
  // (The first event may still report the starting point; the flight then goes up from there.)
  expect(ys[0]).toBeLessThanOrEqual(start);
  expect(ys.at(-1)).toBeLessThan(start);
  expect(on, 'an app screen faded in during the flight').toBe(0);
  // Landed: snapping back on, nothing pinned showing, focus at the top for the keyboard.
  await expect(page.locator('html')).not.toHaveClass(/\bflying\b|\bfree\b/);
  await expect(page.locator('.screen.on')).toHaveCount(0);
  await expect(page.locator('header.top')).toBeFocused();
  await expect(page.locator('footer .totop')).not.toHaveClass(/away/);
  // And the first swipe from the top still lands on screen 1.
  await page.locator('.marks i:nth-child(1)').evaluate(el => el.scrollIntoView({ block: 'start' }));
  await expect(page.locator('.screen:nth-child(1)')).toHaveClass(/\bon\b/);
});

test('home: from the middle of the app screens it flies up too', async ({ page }) => {
  await page.goto('/');
  await page.locator('.marks i:nth-child(4)').evaluate(el => el.scrollIntoView({ block: 'start' }));
  await expect(page.locator('.screen:nth-child(4)')).toHaveClass(/\bon\b/);
  // The link is at the bottom; reach it with the keyboard and press Enter, as a keyboard user would.
  await page.locator('footer .totop').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => Math.round(scrollY)), { timeout: 4000 }).toBe(0);
  await expect(page.locator('header.top')).toBeFocused();
});

test.describe('with Reduce Motion', () => {
  test.use({ reducedMotion: 'reduce' });
  for (const path of ['/', '/privacy']) {
    test(`${path}: back to the top at once, without flying`, async ({ page }) => {
      await page.goto(path);
      await toBottom(page);
      await page.waitForTimeout(300);  // let the scroll to the bottom finish reporting first
      await page.evaluate(() => { window.ys = []; addEventListener('scroll', () => ys.push(scrollY), { passive: true }); });
      await page.locator('footer .totop').click();
      // No animation: one jump to the top, with no positions in between (counted, not timed, so a busy machine is fine).
      await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(0);
      expect((await page.evaluate(() => ys)).filter(y => y > 1).length, 'it glided instead of jumping').toBe(0);
      await expect(page.locator('header.top')).toBeFocused();
    });
  }
});
