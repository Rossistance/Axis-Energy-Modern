import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { sitemapPaths } from './routes';

const paths = sitemapPaths();

test('sitemap lists every route', () => {
  expect(paths.length).toBeGreaterThanOrEqual(15);
  for (const p of [
    '',
    'services/',
    'projects/',
    'why-axis/',
    'about/',
    'about/leadership/',
    'news/',
    'careers/',
    'contact/',
    'work-with-axis/',
    'work-with-axis/developer-project-owner/',
    'work-with-axis/subcontractor/',
    'team/josh-butler/',
    'project/north-carolina-utility-scale-portfolio/',
    'services/solar-epc/',
    'services/battery-storage-and-microgrids/',
    'services/electrical-infrastructure-and-commissioning/',
    'om-and-technical-services/',
    'services/project-rescue/',
    'project/yadkinville-solar/',
    'project/florence-solar-array/',
    'project/edenton-inverter-thermal-event-recovery/',
    'project/fayetteville-flood-resilience-pcs-elevation/',
    'project/mount-olive-asset-recovery/',
  ]) {
    expect(paths).toContain(p);
  }
  // The O&M subpages became sections of the O&M page (2026-10-28); only redirects remain.
  for (const p of [
    'services/om-and-technical-services/',
    'services/om-and-technical-services/repowering/',
  ]) {
    expect(paths).not.toContain(p);
  }
});

for (const path of paths) {
  test(`${path || '/'} renders without console errors and passes axe`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));
    const response = await page.goto(path, { waitUntil: 'networkidle' });
    expect(response?.status(), `status for ${path}`).toBe(200);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/Axis Energy/);
    expect(errors, `console errors on ${path}`).toEqual([]);

    // Search snippets: titles within 65 characters, descriptions 90–160 (pre-launch audit
    // M5 and M12, 2026-11-02).
    const title = await page.title();
    expect(title.length, `title length on ${path}: ${title}`).toBeLessThanOrEqual(65);
    const description =
      (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
    expect(description.length, `description length on ${path}`).toBeGreaterThanOrEqual(90);
    expect(description.length, `description length on ${path}`).toBeLessThanOrEqual(160);

    // @axe-core/playwright ships types for a newer playwright-core; the runtime API is identical.
    // Check the page at rest: wait for entrance transitions to finish so a paragraph caught
    // mid-fade is not read as low contrast (looping decoration is ignored).
    await page
      .waitForFunction(
        () =>
          document
            .getAnimations()
            .every(
              (a) =>
                a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity,
            ),
        undefined,
        { timeout: 8000 },
      )
      .catch(() => {});
    const results = await new AxeBuilder({
      page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]['page'],
    })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'])
      .analyze();
    // Serious and critical issues, plus skipped heading levels (audit M8, 2026-11-02).
    const serious = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical' || v.id === 'heading-order',
    );
    expect(
      serious.map(
        (v) => `${v.id}: ${v.help} (${v.nodes.length} nodes) e.g. ${v.nodes[0]?.target.join(' ')}`,
      ),
      `axe violations on ${path}`,
    ).toEqual([]);
  });
}

test('404 page and legacy redirects exist in the build', async ({ page }) => {
  const res = await page.goto('404/');
  expect(res?.status()).toBe(200);
  await expect(page.locator('main h1')).toContainText('couldn’t find');
  const redirect = await page.goto('team/');
  expect(redirect?.status()).toBeLessThan(400);
  await page.waitForURL(/about\/leadership\/$/);
});
