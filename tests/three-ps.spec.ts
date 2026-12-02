import { test, expect } from '@playwright/test';
import { sitemapPaths } from './routes';

/**
 * The 3 P's update (pain, purpose, promise), approved by the owner on 2026-11-02 with five
 * changes: "Kept producing" replaced, no price or fixed fee on the Plant Health Assessment, no
 * 24/7 hotline (the business number and a response within 24 hours instead), safety figures from
 * 1910 Legacy's consolidated record, and the GE Florence quote as the client testimonial.
 */

const BRAND_LINE = 'Partners from the first drawing to the last service call.';
const BRAND_STATEMENT = 'One contract. One company answering for the whole project.';

test('no page carries the concept review scaffolding or the retired wording', async ({ page }) => {
  for (const path of ['', ...sitemapPaths()]) {
    await page.goto(path);
    await expect.soft(page.locator('[data-p3], [data-p3-label], .tbc'), path).toHaveCount(0);
    const text = (await page.locator('body').textContent()) ?? '';
    for (const retired of [
      '· to confirm',
      'Strategy update concept',
      'Kept producing',
      'kept producing',
      'fixed fee',
      'fixed-fee',
      // "24/7" alone stays allowed: GE Durham's plant runs 24/7.
      '24/7 rapid',
      '24/7 response',
      '24/7 service',
      'one business day',
      // The 24 hours are a reply to the request, not a site visit (Ross, 2026-11-20).
      'Rapid response within 24 hours',
      'Rapid response, within 24 hours',
      'on site within 24',
      'on-site within 24',
      // Audit H1: ask for salary expectations, never salary history.
      'salary history',
      // 2018 brochure lines retired from the service intros (audit D6, owner 2026-11-20).
      'great peace of mind',
      'competitive price',
      'well versed in an assortment',
      // Electrical work is done by Axis or White Electrical, or subbed on larger jobs (Ross, 2026-12-02).
      'done in house',
      'led in house',
      'our own electrical team',
    ]) {
      expect.soft(text.includes(retired), `${path || '/'}: "${retired}"`).toBe(false);
    }
    // Visible text only, so links keep their slugs. "Utility-scale" is retired for distributed
    // generation and no size range is printed (owner, 2026-11-20, audit H7).
    const visible = await page.locator('body').innerText();
    for (const retired of [
      /utility[- ]scale/i,
      /\d\s*[–-]\s*\d+\s*MW\b/,
      // Pain, purpose and promise are woven into the copy, never labelled (owner, 2026-11-20).
      /\bProof:/i,
      /Your risk:/i,
      /Our answer:/i,
      /\bThe pain\b/i,
      /\bOur purpose\b/i,
      /\bOur promise\b/i,
      /Axis Promise/i,
      /Why we exist/i,
    ]) {
      expect.soft(retired.test(visible), `${path || '/'}: ${retired}`).toBe(false);
    }
  }
});

test('home leads with the power of partnership, the brand line and two next steps', async ({
  page,
}) => {
  await page.goto('');
  const hero = page.locator('.hero .partnership');
  // Ross, 2026-11-21: partnership leads, then the brand line and statement, then employee
  // ownership as the reason they hold. The rescue-only pain line is gone from the hero.
  await expect(hero.locator('h1')).toHaveText('The Power of Partnership');
  await expect(hero.locator('.partnership__tagline')).toHaveText(BRAND_LINE);
  await expect(hero.locator('.partnership__statement')).toHaveText(BRAND_STATEMENT);
  await expect(hero.locator('.partnership__pain')).toContainText('100% employee-owned');
  await expect(hero).not.toContainText('the owner pays for it');
  await expect(hero).not.toContainText('Performing for years');
  const ctas = hero.locator('.partnership__cta a');
  await expect(ctas).toHaveText(['Start a project', 'Existing plant? Get it producing']);
  await expect(ctas.first()).toHaveAttribute(
    'href',
    /\/work-with-axis\/developer-project-owner\/$/,
  );
  await expect(ctas.last()).toHaveAttribute('href', /\/om-and-technical-services\/#plant-health$/);

  // One passage under the hero: pain, purpose and promise with no labels (owner, 2026-11-20).
  const band = page.locator('#your-risk');
  await expect(band.locator('h2')).toHaveText('Energy projects fail in the gaps. We close them.');
  await expect(band).toContainText('December 31, 2027');
  await expect(band).toContainText('built right, energized on schedule and still performing');
  await expect(band).toContainText('a response to every request within 24 hours');
  await expect(band.locator('.three-ps__card, .three-ps__step')).toHaveCount(0);
  await expect(band.locator('.three-ps__projects a')).toHaveCount(3);
});

test('Why Axis states the promise and seven commitments, with proof still to come marked as such', async ({
  page,
}) => {
  await page.goto('why-axis/');
  await expect(page.locator('main h1')).toHaveText(BRAND_LINE);
  const items = page.locator('#promise .promise-item');
  await expect(items).toHaveCount(7);
  await expect(items.nth(5).locator('h3')).toHaveText(
    'A response to every request within 24 hours',
  );
  await expect(items.nth(5)).toContainText('Alabama');

  // Safety rates are 1910 Legacy's consolidated figures; in preview, points without a figure
  // show as "To come" (production leaves them out).
  const proof = page.locator('.proof-panel__list li');
  await expect(proof).toHaveCount(4);
  await expect(proof.nth(0)).toContainText('1910 Legacy Enterprises, consolidated');
  await expect(proof.nth(1)).toContainText('1910 Legacy Enterprises, consolidated');
  await expect(proof.first()).toHaveClass(/is-pending/);
});

test('the GE Florence quote shows on Why Axis and the Florence page, unnamed and pending approval', async ({
  page,
}) => {
  for (const path of ['why-axis/', 'project/florence-solar-array/']) {
    await page.goto(path);
    const quote = page.locator('main .testimonial');
    await expect(quote).toHaveCount(1);
    await expect(quote.locator('blockquote')).toContainText(
      '[Axis Energy’s] commitment to quality',
    );
    await expect(quote.locator('blockquote')).not.toContainText('White');
    // Attributed by title and company only (Ross, 2026-11-20).
    await expect(quote.locator('figcaption strong')).toHaveText('GE Solar');
    await expect(quote.locator('figcaption')).toContainText('Senior Project Manager');
    await expect(quote.locator('figcaption')).toHaveText(
      /^\s*GE Solar\s*Senior Project Manager\s*$/,
    );
    await expect(quote.locator('.testimonial__pending')).toHaveText('Pending approval');
  }
});

test('the Plant Health Assessment leads the O&M page, quoted per plant', async ({ page }) => {
  await page.goto('om-and-technical-services/');
  const section = page.locator('#plant-health');
  await expect(section.locator('h2')).toHaveText('Is your plant producing what it should?');
  await expect(section).toContainText('quoted after a short review');
  await expect(section).not.toContainText(/\$|price|fee/i);
  await expect(section.locator('.card')).toHaveCount(3);
  await expect(page.locator('.om-intro__response')).toContainText(
    'We respond to every service request within 24 hours.',
  );
});

test('Project Rescue & EPC Takeover is a service page, in the menu and the footer', async ({
  page,
}) => {
  await page.goto('services/project-rescue/');
  await expect(page.locator('main h1')).toHaveText('Project Rescue & EPC Takeover');
  await expect(page.locator('.crumbs li')).toHaveText([
    'Home',
    'Services',
    'Project Rescue & EPC Takeover',
  ]);
  await expect(page.locator('.rescue-callers > li')).toHaveCount(4);
  await expect(page.locator('.rescue-steps > li')).toHaveCount(5);
  expect(await page.locator('.rescue-proof .project-card').count()).toBeGreaterThanOrEqual(3);
  await expect(page.getByRole('link', { name: 'Talk to us about a takeover' })).toHaveAttribute(
    'href',
    /\/work-with-axis\/developer-project-owner\/$/,
  );
  await expect(
    page.locator('footer').getByRole('link', { name: 'Project Rescue & EPC Takeover' }),
  ).toHaveCount(1);
});

test('storage add-on, About purpose line and the new request types', async ({ page }) => {
  await page.goto('services/battery-storage-and-microgrids/');
  await expect(page.locator('#storage-add-on h2')).toHaveText(
    'Add storage to the solar you already own',
  );
  await page.goto('about/');
  await expect(page.locator('#purpose-title')).toContainText('keeps performing');
  await page.goto('work-with-axis/developer-project-owner/');
  const form = page.locator('form[data-form-id]');
  await expect(form).toContainText('Stalled project / EPC takeover');
  await expect(form).toContainText('Plant Health Assessment');
});

test('the contact band promises a reply within 24 hours and lists no phone number yet', async ({
  page,
}) => {
  await page.goto('');
  const contact = page.locator('.cta-band__contact');
  await expect(contact).toContainText('We respond to every request within 24 hours');
  await expect(contact.locator('a[href^="tel:"]')).toHaveCount(0);
});
