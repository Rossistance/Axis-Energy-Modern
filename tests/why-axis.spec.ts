import { test, expect } from '@playwright/test';

/**
 * Why Axis: ten commitments (the seven and Josh's six cards merged, 2026-12-04; cards' copy
 * supplied 2026-10-28, retitled as outcomes in the 3 P's update, 2026-11-02, each proof written
 * into its text 2026-11-20) with a
 * closing call to action, the stat cards without the rankings list, no O&M excellence
 * section, and the safety partners graphic in place of the testimonial. Employee ownership
 * moved to About.
 */

/** Josh's six cards now live inside the ten commitments (Ross, 2026-12-04). */
const merged = [
  ['One call, one accountable team', 'NCEMC'],
  ['Backed, bonded and there at turnover', 'since 1910'],
  ['Quality you can verify at handover', 'infrared baseline'],
  ['The right crew for your site and scale', '36.5 MWdc'],
  ['Owners on your project, not just employees', '100% employee-owned'],
  ['Everyone home safe, and your operations keep running', 'Avetta, Veriforce and ISNetworld'],
] as const;

test('the six cards are merged into the ten commitments, each with its proof', async ({ page }) => {
  await page.goto('why-axis/');
  await expect(page.locator('.pillars')).toHaveCount(0);
  const items = page.locator('#promise .promise-item');
  await expect(items).toHaveCount(10);
  for (const [title, proof] of merged) {
    const item = items.filter({ has: page.locator('h3', { hasText: title }) });
    await expect(item).toHaveCount(1);
    await expect(item).toContainText(proof);
  }
  await expect(page.locator('.pillars-close')).toHaveCount(1);
  const text = (await page.locator('main').textContent()) ?? '';
  for (const old of [
    'Total Solution',
    'Strong Financial Position',
    'Bench Strength',
    'Total project peace of mind',
  ]) {
    expect(text).not.toContain(old);
  }
});

test('the commitments are followed by a call to action to Work with Axis and Projects', async ({ page }) => {
  await page.goto('why-axis/');
  const close = page.locator('.pillars-close');
  await expect(close.locator('h3')).toHaveText('Let’s Put Our Experience to Work on Your Project.');
  await expect(close.locator('p')).toContainText('talk with Axis about the next step.');
  const primary = close.locator('a.btn--primary');
  const secondary = close.locator('a.btn--secondary');
  await expect(primary).toHaveText('Work with Axis');
  await expect(primary).toHaveAttribute('href', /\/work-with-axis\/$/);
  await expect(secondary).toHaveText('Explore our projects');
  await expect(secondary).toHaveAttribute('href', /\/projects\/$/);
  // The block follows the commitments directly.
  await expect(page.locator('#promise + section .pillars-close')).toHaveCount(1);

  await primary.click();
  await expect(page).toHaveURL(/\/work-with-axis\/$/);
  await expect(page.locator('main h1')).toHaveCount(1);
});

test('By the numbers keeps the stat cards and drops the rankings list', async ({ page }) => {
  await page.goto('why-axis/');
  const numbers = page.locator('#by-the-numbers');
  await expect(numbers.locator('h2')).toHaveText('A track record you can underwrite');
  await expect(numbers.locator('.stat')).toHaveCount(5);
  await expect(numbers.locator('table, ol, .rankings')).toHaveCount(0);
});

test('the O&M excellence section and the old testimonial are gone', async ({ page }) => {
  await page.goto('why-axis/');
  await expect(page.locator('#om')).toHaveCount(0);
  // Only the GE Florence quote (2026-11-02), and only in preview until it is approved.
  await expect(page.locator('main blockquote')).toHaveCount(1);
  const text = (await page.locator('main').textContent()) ?? '';
  expect(text).not.toMatch(/O&M excellence/i);
  expect(text).not.toContain('TJ Murphy');
  expect(text).not.toContain('Environomics');
  // Employee ownership now lives on About.
  await expect(page.locator('#employee-owned, .owners')).toHaveCount(0);
});

test('safety shows the three partner logos over an Axis project photo', async ({ page }) => {
  await page.goto('why-axis/');
  const graphic = page.locator('#safety .safety-partners');
  await graphic.scrollIntoViewIfNeeded();
  await expect(graphic.locator('h3')).toHaveText(
    'Our safety program is graded by the industry’s contractor platforms',
  );
  const logos = graphic.locator('.safety-partners__logos img');
  await expect(logos).toHaveCount(3);
  expect(await logos.evaluateAll((els) => els.map((el) => el.getAttribute('alt')))).toEqual([
    'Avetta',
    'Veriforce',
    'ISNetworld',
  ]);
  for (let i = 0; i < 3; i++) {
    const logo = logos.nth(i);
    await expect(logo).toBeVisible();
    await expect
      .poll(() => logo.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
    // Full-strength marks: only the photo underneath is toned down.
    expect(await logo.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  }
  const photo = graphic.locator('.safety-partners__photo img');
  await expect(photo).toHaveAttribute('src', /walnut-grove-microgrid/);
  await expect(photo).toHaveAttribute('alt', '');
});

for (const [width, layout] of [
  [1280, 'in a row'],
  [390, 'stacked'],
] as const) {
  test(`the partner logos sit ${layout} at ${width}px without overflowing`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('why-axis/');
    const graphic = page.locator('.safety-partners');
    await graphic.scrollIntoViewIfNeeded();
    // The logos arrive one after another (framework stagger); measure once they have landed.
    await page.waitForTimeout(1800);
    const box = (await graphic.boundingBox())!;
    const items = page.locator('.safety-partners__logos li');
    const boxes = [];
    for (let i = 0; i < 3; i++) boxes.push((await items.nth(i).boundingBox())!);
    for (const b of boxes) {
      expect(b.x).toBeGreaterThanOrEqual(box.x);
      expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
    }
    if (layout === 'in a row') {
      expect(Math.abs(boxes[0].y - boxes[2].y)).toBeLessThan(2);
      expect(boxes[1].x).toBeGreaterThan(boxes[0].x);
    } else {
      expect(boxes[1].y).toBeGreaterThan(boxes[0].y);
      expect(boxes[2].y).toBeGreaterThan(boxes[1].y);
    }
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });
}
