import { expect, test } from '@playwright/test';
import { socialMediaExamples } from '../../content/portfolio/social-media-examples';
import { websiteExamples } from '../../content/portfolio/website-examples';
import { services } from '../../content/services';

const arabicNames = [
  'تقارير الأداء والتحليلات',
  'إدارة منصات التواصل الاجتماعي',
  'الاستراتيجية والتخطيط الإبداعي',
  'جدولة المحتوى ومتابعة الحملات',
];

test('social media concepts use the supplied images throughout the showcase and portfolio', async ({ page, request }) => {
  expect(socialMediaExamples.map(example => example.name.ar)).toEqual(arabicNames);
  expect(socialMediaExamples).toHaveLength(4);
  for (let i = 0; i < socialMediaExamples.length; i++) {
    const example = socialMediaExamples[i];
    expect(example.name.en.trim()).not.toBe('');
    expect(example.description.ar.trim()).not.toBe('');
    expect(example.description.en.trim()).not.toBe('');
    expect(example.image).toBe(i === 0 ? '/assets/portfolio/social-media/social-04.png' : `/assets/portfolio/website-updates/image${i + 1}.png`);
    const response = await request.get(example.image);
    expect(response.status(), example.image).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  }

  for (const lang of ['ar', 'en'] as const) for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=' + lang, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered', '', { timeout: 20000 });
    const row = page.locator('.pf-showcase-list li').nth(6);
    await expect(row.locator('a')).toHaveAttribute('href', lang === 'ar' ? '/services/social-media' : '/services/social-media?lang=en');
    await row.locator('button').evaluate((button: HTMLButtonElement) => button.click());
    const stage = page.locator('.pf-showcase-cards');
    await expect(stage).toHaveAttribute('data-service', 'social-media');
    const cards = stage.locator(':scope > .pf-showcase-card');
    const choices = stage.locator('.pf-mobile-example-switcher button');
    await expect(cards).toHaveCount(3);
    await expect(choices).toHaveCount(4);
    for (let i = 0; i < 3; i++) await expect(cards.nth(i).locator('img')).toHaveAttribute('src', socialMediaExamples[i].image);
    for (let i = 0; i < socialMediaExamples.length; i++) {
      const example = socialMediaExamples[i];
      await expect(choices.nth(i)).toHaveAttribute('aria-label', example.name[lang]);
      await choices.nth(i).click();
      await expect(choices.nth(i)).toHaveAttribute('aria-pressed', 'true');
      await expect(cards.first().locator('img')).toHaveAttribute('src', example.image);
      await expect(cards.first().locator('img')).toHaveCSS('object-fit', 'fill');
    }

    await page.goto('/services/social-media?lang=' + lang, { waitUntil: 'domcontentloaded' });
    const hero = page.locator('.pf-svc-stack img');
    const gallery = page.locator('#projects .social-media-gallery');
    const projects = gallery.locator('.social-media-card');
    await expect(hero).toHaveCount(3);
    await expect(projects).toHaveCount(4);
    for (let i = 0; i < socialMediaExamples.length; i++) {
      const example = socialMediaExamples[i];
      const image = projects.nth(i).locator('.social-media-card-image img');
      if (i < 3) {
        await expect(hero.nth(i)).toHaveAttribute('src', example.image);
        await expect(hero.nth(i)).toHaveCSS('object-fit', 'fill');
      }
      await expect(projects.nth(i).locator('h3')).toContainText(example.name[lang]);
      await expect(projects.nth(i)).toContainText(example.description[lang]);
      await expect(image).toHaveAttribute('src', example.image);
      await expect(image).toHaveCSS('height', /px/);
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    await page.goto('/work?lang=' + lang, { waitUntil: 'domcontentloaded' });
    const work = page.locator('.pf-index');
    const serviceLabel = services.find(service => service.slug === 'social-media')![lang];
    await work.getByRole('button', { name: serviceLabel, exact: true }).click();
    await expect(page).toHaveURL(/category=social-media/);
    for (const example of socialMediaExamples) {
      const card = work.locator(`#example-${example.id}`);
      await expect(card.locator('h3')).toContainText(example.name[lang]);
      await expect(card.locator('img')).toHaveAttribute('src', example.image);
    }
    await work.locator('input[type="search"]').fill(socialMediaExamples[0].name[lang]);
    await expect(work).toContainText(socialMediaExamples[0].name[lang]);
    await expect(work).not.toContainText(socialMediaExamples[1].name[lang]);

    // تبقى نماذج الخدمات الأخرى قابلة للتصفية والبحث كما كانت.
    await page.goto('/work?lang=' + lang + '&category=websites&q=Jamalak', { waitUntil: 'domcontentloaded' });
    await expect(work).toContainText(websiteExamples[0].name[lang]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
});
