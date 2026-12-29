// Home page: the hero fits, and each pinned app screen snaps in whole and undistorted.
// SCREENS: how many app screens the home page shows (build.py, SCREENS).
const SCREENS = 7;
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

test('there is one snap mark per app screen', async ({ page }) => {
  await expect(page.locator('.screen')).toHaveCount(SCREENS);
  await expect(page.locator('.marks i')).toHaveCount(SCREENS);
});

for (let n = 1; n <= SCREENS; n++) {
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
    // The pinned section fills the whole screen: neither the hero above nor the next section below peeks in.
    const stage = await box(page, '.stage');
    expect(stage.top, 'something peeks in above').toBeLessThanOrEqual(0.5);
    expect(stage.bottom, 'the next section peeks in below').toBeGreaterThanOrEqual(view.height - 0.5);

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

test('every swipe: the screen starts only once the page rests, always after the same short pause', async ({ page }) => {
  // The page scrolls smoothly (scroll-behavior); the test's own steps must not, or a slow machine lags behind.
  // Record when scrolling last moved and when each screen got its 'on' class.
  await page.evaluate(() => {
    window.t = { scroll: 0, on: [] };
    addEventListener('scroll', () => { t.scroll = performance.now(); }, { passive: true });
    new MutationObserver(list => list.forEach(m => {
      if (m.target.classList.contains('on') && !m.oldValue?.includes('on')) t.on.push({ n: [...m.target.parentNode.children].indexOf(m.target) + 1, at: performance.now(), y: scrollY, sinceScroll: performance.now() - t.scroll });
    })).observe(document.querySelector('.screens'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  });
  // A swipe: the page glides for a while, ending somewhat before or past the next screen; snapping does the rest.
  // Short and long glides, stopping short and overshooting, forward through all screens and back again.
  const glide = (to, ms) => page.evaluate(([to, ms]) => new Promise(done => {
    const from = scrollY, start = performance.now();
    const frame = now => {
      const k = Math.min(1, (now - start) / ms);
      scrollTo({ top: from + (to - from) * (1 - (1 - k) ** 3), behavior: 'instant' });
      k < 1 ? requestAnimationFrame(frame) : done();
    };
    requestAnimationFrame(frame);
  }), [to, ms]);
  const markTop = n => page.locator(`.marks i:nth-child(${n})`).evaluate(el => el.getBoundingClientRect().top + scrollY);
  const step = await page.locator('.marks i').first().evaluate(el => el.offsetHeight);
  const pace = [[-0.25, 500], [0.2, 250], [0, 900], [-0.1, 150], [0.3, 600], [-0.2, 300], [0.1, 450]];
  const forth = Array.from({ length: SCREENS }, (_, i) => [i + 1, ...pace[i % pace.length]]);
  const route = [...forth, [SCREENS - 1, 0.15, 400], [SCREENS - 2, -0.3, 200]];
  const seen = [];
  for (const [n, off, ms] of route) {
    const before = await page.evaluate(() => t.on.length);
    await glide(await markTop(n) + off * step, ms);
    await expect(page.locator(`.screen:nth-child(${n})`)).toHaveClass(/\bon\b/);
    await page.waitForTimeout(250);
    seen.push(...await page.evaluate(b => t.on.slice(b).map(s => ({ ...s, movedAfter: t.scroll > s.at, drift: Math.abs(scrollY - s.y) })), before));
  }
  expect(seen.map(s => s.n), 'each swipe brings exactly the next screen, once').toEqual(route.map(([n]) => n));
  for (const s of seen) {
    // Never while the page still moves: no scroll step after the screen started. And never long after the rest.
    // A rounding step of a pixel or two after the snap is invisible (the stage is pinned); a real glide is not.
    expect(s.movedAfter && s.drift > 3, `screen ${s.n} started, then the page still moved ${Math.round(s.drift)} px`).toBe(false);
    expect(s.sinceScroll, `screen ${s.n}: ${Math.round(s.sinceScroll)} ms after the last scroll step`).toBeLessThanOrEqual(250);
  }
  const pauses = seen.map(s => s.sinceScroll);
  expect(Math.max(...pauses) - Math.min(...pauses), `pauses ${pauses.map(Math.round)}`).toBeLessThanOrEqual(150);
});

test('after the last screen the page scrolls freely, and one swipe up brings it back', async ({ page }) => {
  const glide = (to, ms) => page.evaluate(([to, ms]) => new Promise(done => {
    const from = scrollY, start = performance.now();
    const frame = now => {
      const k = Math.min(1, (now - start) / ms);
      scrollTo({ top: from + (to - from) * (1 - (1 - k) ** 3), behavior: 'instant' });
      k < 1 ? requestAnimationFrame(frame) : done();
    };
    requestAnimationFrame(frame);
  }), [to, ms]);
  const top = sel => page.locator(sel).evaluate(el => el.getBoundingClientRect().top + scrollY);
  await page.locator(`.marks i:nth-child(${SCREENS})`).evaluate(el => el.scrollIntoView({ block: 'start' }));
  await expect(page.locator(`.screen:nth-child(${SCREENS})`)).toHaveClass(/\bon\b/);
  // One swipe on: the next section arrives at the top (or the page ends, on a large screen), and the last screen has left.
  const light = await top('.light');
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  expect(max, 'the next section can reach the top of the screen').toBeGreaterThanOrEqual(light);
  const rest = light;
  // Land where a finished snap lands. (A swipe imitated in small scroll steps is unreliable on a busy test machine:
  // WebKit then may not snap at all. The snapping itself is covered by the swipe test above.)
  await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), rest);
  await expect.poll(() => page.evaluate(() => Math.round(scrollY)), { timeout: 3000 }).toBe(Math.round(rest));
  await expect(page.locator('.screen.on')).toHaveCount(0);
  await expect(page.locator('html')).toHaveClass(/\bfree\b/);
  // Inside it, the page stays exactly where a swipe ends: no pull to the start or to the footer.
  for (const to of [light + 137, light + 412, light + 801, light + 60].map(y => Math.round(Math.min(max, y)))) {
    await glide(to, 250);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => Math.round(scrollY))).toBe(to);
  }
  // Back up past its start: snapping is on again, and the page comes to rest on the last screen.
  const view = page.viewportSize();
  await glide(rest - view.height * 0.7, 300);
  await expect(page.locator(`.screen:nth-child(${SCREENS})`)).toHaveClass(/\bon\b/);
  await expect(page.locator('html')).not.toHaveClass(/\bfree\b/);
});

test.describe('with Reduce Motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('screens are a plain list, all visible and undistorted', async ({ page }) => {
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
    for (let n = 1; n <= SCREENS; n++) {
      const img = page.locator(`.screen:nth-child(${n}) .phone img`);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      const [w, h, natural] = await img.evaluate(el => [el.getBoundingClientRect().width, el.getBoundingClientRect().height, el.naturalWidth / el.naturalHeight]);
      expect(w / h).toBeCloseTo(natural, 2);
    }
  });
});
