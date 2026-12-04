import { expect, test } from '@playwright/test';
import { services } from '../../content/services';

const examples = [
  { id: 'mujeeb', ar: 'مجيب', en: 'Mujeeb' },
  { id: 'masar', ar: 'مسار', en: 'Masar' },
  { id: 'brandia', ar: 'برانديا', en: 'Brandia' },
] as const;

test('automation concepts appear in the showcase, service details and searchable work gallery', async ({ page, request }) => {
  for (const example of examples) {
    expect((await request.get(`/assets/portfolio/automation/${example.id}.png`)).status()).toBe(200);
  }

  for (const lang of ['ar', 'en'] as const) for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=' + lang, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered', '', { timeout: 20000 });

    const row = page.locator('.pf-showcase-list li').nth(4);
    await expect(row.locator('a')).toHaveAttribute('href', lang === 'ar' ? '/services/automation-ai' : '/services/automation-ai?lang=en');
    await row.locator('button').evaluate((button: HTMLButtonElement) => button.click());
    const stage = page.locator('.pf-showcase-cards');
    await expect(stage).toHaveAttribute('data-service', 'automation-ai');
    const cards = stage.locator(':scope > .pf-showcase-card');
    await expect(cards).toHaveCount(3);
    for (let i = 0; i < examples.length; i++) {
      await expect(cards.nth(i).locator('.pf-website-example-bar')).toContainText(examples[i][lang]);
      const image = cards.nth(i).locator('img');
      await expect(image).toHaveAttribute('src', `/assets/portfolio/automation/${examples[i].id}.png`);
      await expect(image).toHaveCSS('object-fit', 'contain');
      await expect(cards.nth(i).locator('a')).toHaveCount(0);
    }
    if (lang === 'ar' && width !== 768) await stage.screenshot({ path: `reports/automation-showcase-${width}.png`, animations: 'disabled' });

    await page.goto('/services/automation-ai?lang=' + lang, { waitUntil: 'domcontentloaded' });
    const hero = page.locator('.pf-svc-stack img');
    const section = page.locator('#projects');
    const projects = section.locator('.pf-automation-project-row');
    await expect(hero).toHaveCount(3);
    await expect(projects).toHaveCount(3);
    for (let i = 0; i < examples.length; i++) {
      const image = projects.nth(i).locator('img');
      await expect(hero.nth(i)).toHaveAttribute('src', `/assets/portfolio/automation/${examples[i].id}.png`);
      await expect(hero.nth(i)).toHaveCSS('object-fit', 'contain');
      await expect(image).toHaveAttribute('src', `/assets/portfolio/automation/${examples[i].id}.png`);
      await expect(image).toHaveCSS('object-fit', 'contain');
      await expect(projects.nth(i).locator('h3')).toContainText(examples[i][lang]);
      await expect(projects.nth(i).locator('.pf-row-body p')).not.toBeEmpty();
      await expect(projects.nth(i).locator('.pf-mini-features li')).toHaveCount(5);
      await expect(projects.nth(i).locator('a')).toHaveCount(0);
    }
    await expect(section.locator('.pf-project-row.flip')).toHaveCount(1);
    if (lang === 'ar' && width !== 768) await section.screenshot({ path: `reports/automation-projects-${width}.png`, animations: 'disabled' });

    await page.goto('/work?lang=' + lang, { waitUntil: 'domcontentloaded' });
    const work = page.locator('.pf-index');
    const automationLabel = services.find(service => service.slug === 'automation-ai')![lang];
    await expect(async () => {
      await work.getByRole('button', { name: automationLabel, exact: true }).click();
      await expect(page).toHaveURL(/category=automation-ai/, { timeout: 2000 });
    }).toPass({ timeout: 30000 });
    await expect(work.locator('.pf-automation-project-row')).toHaveCount(3);
    for (const example of examples) await expect(work.locator(`#example-${example.id} h3`)).toContainText(example[lang]);
    await work.locator('input[type="search"]').fill(lang === 'ar' ? 'مجيب' : 'Mujeeb');
    await expect(work.locator('.pf-automation-project-row')).toHaveCount(1);
    await expect(work.locator('#example-mujeeb')).toBeVisible();
    await expect(work.locator('#example-masar')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('automation work gallery remains usable in dark mode on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => localStorage.setItem('manufacturing-edge-theme', 'dark'));
  await page.goto('/work?category=automation-ai', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.pf-index .work-tools input')).toBeVisible();
  await expect(page.locator('.pf-index .pf-automation-project-row')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});
