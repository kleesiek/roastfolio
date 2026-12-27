// Home page: the hero fits, and each of the six pinned app screens snaps in whole and undistorted.
import { test, expect } from '@playwright/test';

const box = (page, selector) => page.locator(selector).first().evaluate(el => {
  const r = el.getBoundingClientRect();
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
});
const apart = (a, b) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
const inside = (a, page) => a.left >= -1 && a.top >= -1 && a.right <= page.width + 1 && a.bottom <= page.height + 1;

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => Promise.all([...document.images].map(img => img.decode().catch(() => {}))));
});

test('nothing is wider than the screen', async ({ page }) => {
  const [scroll, width] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  expect(scroll).toBeLessThanOrEqual(width);
});

test('hero: cup sits beside the name without touching it', async ({ page }) => {
  const cup = await box(page, '.cup');
  const cupbox = await box(page, '.cupbox');
  const name = await box(page, '.hero h1');
  const sub = await box(page, '.hero .sub');
  expect(cup.width).toBeLessThanOrEqual(cupbox.width + 1);
  expect(cup.width / cup.height).toBeCloseTo(900 / 758, 1);
  expect(apart(cup, name), 'cup overlaps the name').toBe(true);
  expect(apart(cup, sub), 'cup overlaps the subtitle').toBe(true);
  expect(cup.right).toBeLessThanOrEqual(name.left);
});

test('hero: the cup photo has no black square around it', async ({ page }) => {
  // The photo's corners are pure black; blended into the hero they must take on its brown, like the area just beside it.
  await page.evaluate(() => document.querySelectorAll('.steam').forEach(s => s.remove()));
  const cup = await box(page, '.cup');
  const shot = await page.screenshot({ clip: { x: cup.left - 6, y: cup.top, width: 12, height: 12 } });
  const { PNG } = await import('pngjs');
  const png = PNG.sync.read(shot);
  const at = (x, y) => { const i = (png.width * y + x) * 4; return png.data[i] + png.data[i + 1] + png.data[i + 2]; };
  const s = png.width / 12;
  const inside = at(Math.round(9 * s), Math.round(3 * s)), outside = at(Math.round(2 * s), Math.round(3 * s));
  expect(Math.abs(inside - outside), `corner ${inside} vs beside ${outside}`).toBeLessThanOrEqual(24);
});

test('heading of the app screens is hidden until the first swipe', async ({ page }) => {
  await expect(page.locator('.stage')).not.toHaveClass(/live/);
});

for (let n = 1; n <= 6; n++) {
  test(`screen ${n} snaps in whole, undistorted, text before picture`, async ({ page }) => {
    await page.locator(`.marks i:nth-child(${n})`).evaluate(el => el.scrollIntoView({ block: 'start' }));
    const screen = page.locator(`.screen:nth-child(${n})`);
    await expect(screen).toHaveClass(/\bon\b/);
    await expect(page.locator('.screen.on')).toHaveCount(1);
    await expect(page.locator('.stage')).toHaveClass(/live/);
    // Let every transition finish (longest: .5 s delay + 1 s).
    await page.waitForTimeout(1800);
    await expect(screen.locator('.phone')).toHaveCSS('opacity', '1');

    const view = page.viewportSize();
    const phone = await box(page, `.screen:nth-child(${n}) .phone`);
    const img = await box(page, `.screen:nth-child(${n}) .phone img`);
    const say = await box(page, `.screen:nth-child(${n}) .say`);
    const kicker = await box(page, '.stage .kicker');
    expect(inside(phone, view), `phone cut off: ${JSON.stringify(phone)}`).toBe(true);
    expect(inside(say, view), `text cut off: ${JSON.stringify(say)}`).toBe(true);
    expect(apart(phone, say), 'phone overlaps its text').toBe(true);
    expect(apart(kicker, phone) && apart(kicker, say), 'heading overlaps the screen').toBe(true);

    // The screenshot keeps the proportions of the real iPhone screen: nothing is cropped or squeezed.
    const natural = await screen.locator('.phone img').evaluate(el => el.naturalWidth / el.naturalHeight);
    expect(img.width / img.height).toBeCloseTo(natural, 2);
    // Big enough to read: at least 40 % of a phone's width, or 12 rem on wide screens.
    expect(img.width).toBeGreaterThanOrEqual(Math.min(view.width * 0.4, 192));

    // Order: number, then title and text, then the picture.
    const delay = sel => screen.locator(sel).evaluate(el => parseFloat(getComputedStyle(el).transitionDelay));
    const [num, h3, p, pic] = await Promise.all(['.num', 'h3', 'p', '.phone'].map(delay));
    expect(num).toBeLessThanOrEqual(h3);
    expect(h3).toBeLessThanOrEqual(p);
    expect(p).toBeLessThan(pic);
  });
}

test('swiping back hands the screen over to the previous one', async ({ page }) => {
  await page.locator('.marks i:nth-child(3)').evaluate(el => el.scrollIntoView({ block: 'start' }));
  await expect(page.locator('.screen:nth-child(3)')).toHaveClass(/\bon\b/);
  await page.locator('.marks i:nth-child(2)').evaluate(el => el.scrollIntoView({ block: 'start' }));
  await expect(page.locator('.screen:nth-child(2)')).toHaveClass(/\bon\b/);
  await expect(page.locator('.screen:nth-child(3)')).not.toHaveClass(/\bon\b|past/);
  await expect(page.locator('.screen:nth-child(1)')).toHaveClass(/past/);
});

test.describe('with Reduce Motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('screens are a plain list, all visible and undistorted', async ({ page }) => {
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
    for (let n = 1; n <= 6; n++) {
      const img = page.locator(`.screen:nth-child(${n}) .phone img`);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      const [w, h, natural] = await img.evaluate(el => [el.getBoundingClientRect().width, el.getBoundingClientRect().height, el.naturalWidth / el.naturalHeight]);
      expect(w / h).toBeCloseTo(natural, 2);
    }
  });
});
