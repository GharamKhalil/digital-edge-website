import { expect, test } from '@playwright/test';
import { brandingExamples } from '../../content/portfolio/branding-examples';

const projects = [
  { ar: 'ركائز', en: 'RAKAEZ', image: 'rakaez.png', width: 1536, height: 1024 },
  { ar: 'ريفان', en: 'RIVAN EVENTS', image: 'rivan-events.png', width: 1672, height: 941 },
  { ar: 'بريز', en: 'Breeze', image: 'breeze.png', width: 1672, height: 941 },
  { ar: 'مصنع الريادة', en: 'Al-Riyada Factory', image: 'al-riyada-factory.png', width: 1672, height: 941 },
  { ar: 'رحيق', en: 'RAHEEQ', image: 'raheeq.png', width: 1672, height: 941 },
] as const;

test('branding concepts load in order and the image viewer works in both languages at each layout', async ({ page, request }) => {
  for (const project of projects) {
    const response = await request.get(`/assets/portfolio/branding/${project.image}`);
    expect(response.status(), project.image).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  }

  for (const lang of ['ar', 'en'] as const) for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/services/design?lang=${lang}`, { waitUntil: 'domcontentloaded' });
    const gallery = page.locator('.branding-gallery');
    const cards = gallery.locator('.branding-card.pf-project-row');
    await expect(cards).toHaveCount(projects.length);
    const hero = page.locator('.pf-svc-stack img');
    await expect(hero).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await expect(hero.nth(i)).toHaveAttribute('src', `/assets/portfolio/branding/${projects[i].image}`);
      await expect(hero.nth(i)).toHaveCSS('height', /px/);
    }

    for (let i = 0; i < projects.length; i++) {
      const card = cards.nth(i);
      const image = card.locator('.branding-card-image img');
      await expect(card).toContainText(projects[i][lang]);
      await expect(card).toHaveClass(i % 2 ? /\bflip\b/ : /\bpf-project-row\b/);
      if (i % 2 === 0) await expect(card).not.toHaveClass(/\bflip\b/);
      await expect(image).toHaveAttribute('src', `/assets/portfolio/branding/${projects[i].image}`);
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(projects[i].width);
      expect(await image.evaluate((img: HTMLImageElement) => img.naturalHeight)).toBe(projects[i].height);
      const ratio = await image.evaluate((img: HTMLImageElement) => [img.clientWidth / img.clientHeight, img.naturalWidth / img.naturalHeight]);
      expect(Math.abs(ratio[0] - ratio[1])).toBeLessThan(.02);
    }
    if (lang === 'ar' && width !== 768) await gallery.screenshot({ path: `reports/branding-gallery-${width}.png`, animations: 'disabled' });

    const trigger = cards.first().locator('.branding-card-image');
    const dialog = page.getByRole('dialog');
    await expect(async () => {
      await trigger.focus();
      await page.keyboard.press('Enter');
      await expect(dialog).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 30000 });
    await expect(dialog.locator('.project-frame > img')).toHaveAttribute('src', `/assets/portfolio/branding/${projects[0].image}`);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('home design preview uses the identity images and can select all five projects', async ({ page }) => {
  for (const lang of ['ar', 'en'] as const) for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=' + lang, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered', '', { timeout: 20000 });
    const design = page.locator('.pf-showcase-list li').nth(5).locator('button');
    if (width === 1440) await design.hover();
    else await design.click();
    const stage = page.locator('.pf-showcase-cards');
    await expect(stage).toHaveAttribute('data-service', 'design');
    const cards = stage.locator(':scope > .pf-showcase-card');
    await expect(cards).toHaveCount(3);
    const switcher = stage.locator('.pf-mobile-example-switcher');
    await expect(switcher.locator('button')).toHaveCount(projects.length);

    for (let i = 0; i < projects.length; i++) {
      const button = switcher.getByRole('button', { name: projects[i][lang], exact: true });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      for (let offset = 0; offset < 3; offset++) {
        const project = projects[(i + offset) % projects.length];
        const image = cards.nth(offset).locator('img');
        await expect(image).toHaveAttribute('src', `/assets/portfolio/branding/${project.image}`);
        await expect(image).toHaveCSS('height', /px/);
        await expect(cards.nth(offset).locator('.project-frame-header')).toContainText(project[lang]);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('branding gallery and viewer remain usable in dark mode on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => localStorage.setItem('manufacturing-edge-theme', 'dark'));
  await page.goto('/services/design', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const trigger = page.locator('.branding-card-image').last();
  const dialog = page.getByRole('dialog', { name: 'معرض صور المشروع' });
  await expect(async () => {
    await trigger.click();
    await expect(dialog).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 30000 });
  await expect(dialog.locator('img')).toHaveAttribute('src', '/assets/portfolio/branding/raheeq.png');
  await dialog.getByRole('button', { name: 'إغلاق المعرض' }).click();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});


test('work includes the identity projects with their colors and alternating image placement', async ({page}) => {
  for (const lang of ['ar', 'en'] as const) for (const width of [390, 1440]) {
    await page.setViewportSize({width, height: 900});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto(`/work?category=design&lang=${lang}`, {waitUntil: 'domcontentloaded'});
    const gallery = page.locator('.pf-index .branding-gallery');
    const cards = gallery.locator('.branding-card');
    await expect(cards).toHaveCount(brandingExamples.length);
    for (let i = 0; i < brandingExamples.length; i++) {
      const project = brandingExamples[i];
      const card = cards.nth(i);
      await expect(card).toHaveAttribute('id', `example-${project.id}`);
      await expect(card.locator('h3')).toContainText(project.name[lang]);
      await expect(card.locator('img')).toHaveAttribute('src', project.image);
      const colors = card.locator('.pf-swatches [role="img"]');
      await expect(colors).toHaveCount(2);
      await expect(colors.nth(0)).toHaveAttribute('aria-label', project.background);
      await expect(colors.nth(1)).toHaveAttribute('aria-label', project.accent);
      if (width === 1440) {
        const image = await card.locator('.pf-row-visual').boundingBox();
        const copy = await card.locator('.pf-row-body').boundingBox();
        expect(image).not.toBeNull();
        expect(copy).not.toBeNull();
        const imageIsLeft = image!.x < copy!.x;
        const firstImageIsLeft = lang === 'en';
        expect(imageIsLeft).toBe(i % 2 === 0 ? firstImageIsLeft : !firstImageIsLeft);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    await page.locator('.work-tools input[type="search"]').fill(brandingExamples[0].name[lang]);
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toHaveAttribute('id', `example-${brandingExamples[0].id}`);
  }
});
