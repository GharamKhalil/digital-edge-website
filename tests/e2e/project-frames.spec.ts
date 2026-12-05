import {expect, test} from '@playwright/test';
import {socialMediaExamples} from '../../content/portfolio/social-media-examples';
import {storeOperationExamples} from '../../content/portfolio/store-operation-examples';
import {services} from '../../content/services';

test('illustrative service images use natural-width frames and accessible galleries', async ({page}) => {
  for (const lang of ['ar', 'en'] as const) for (const width of [390, 1440]) {
    await page.setViewportSize({width, height: 900});
    await page.emulateMedia({reducedMotion: 'reduce'});
    for (const [slug, items] of [['social-media', socialMediaExamples], ['store-operations', storeOperationExamples]] as const) {
      await page.goto(`/services/${slug}?lang=${lang}`, {waitUntil: 'networkidle'});
      const cards = page.locator('#projects .social-media-card');
      await expect(cards).toHaveCount(items.length);
      for (let i = 0; i < items.length; i++) {
        const card = cards.nth(i);
        await expect(card.locator('h3')).toHaveText(items[i].name[lang]);
        await expect(card.locator('.project-frame-header')).toHaveCount(1);
        const image = card.locator('.project-frame > img');
        await expect(image).toHaveAttribute('src', items[i].image);
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
        const geometry = await image.evaluate((img: HTMLImageElement) => ({width: img.clientWidth, parent: img.parentElement!.clientWidth, ratio: img.clientWidth / img.clientHeight, natural: img.naturalWidth / img.naturalHeight}));
        expect(Math.abs(geometry.width - geometry.parent)).toBeLessThanOrEqual(1);
        expect(Math.abs(geometry.ratio - geometry.natural)).toBeLessThan(.02);
      }
      const trigger = cards.first().locator('button');
      await trigger.click();
      const dialog = page.locator('dialog.project-frame-lightbox[open]');
      await expect(dialog.locator('.project-frame > img')).toHaveAttribute('src', items[0].image);
      await page.keyboard.press('ArrowRight');
      await expect(dialog.locator('.project-frame > img')).toHaveAttribute('src', items[1].image);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
  }
});

test('the overlapping home gallery stays within its allocated space', async ({page}) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({width, height: 900});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto('/', {waitUntil: 'networkidle'});
    const stage = page.locator('.pf-showcase-cards');
    await expect(stage.locator(':scope > .pf-showcase-card')).toHaveCount(3);
    await expect.poll(() => stage.evaluate(element => {
      const bottom = element.getBoundingClientRect().bottom;
      return Math.max(...Array.from(element.querySelectorAll(':scope > .pf-showcase-card')).map(card => card.getBoundingClientRect().bottom - bottom));
    })).toBeLessThanOrEqual(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    const first = stage.locator('.pf-showcase-card button').first();
    await first.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog.project-frame-lightbox[open]');
    await expect(dialog.locator('.project-frame > img')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(first).toBeFocused();
  }
});

test('store operations examples are excluded from the work page', async ({page}) => {
  await page.goto('/work?lang=en', {waitUntil: 'networkidle'});
  const work = page.locator('.pf-index');
  const category = services.find(service => service.slug === 'store-operations')!;
  await expect(work.getByRole('button', {name: category.en, exact: true})).toHaveCount(0);
  for (const example of storeOperationExamples) {
    await expect(work.locator(`#example-${example.id}`)).toHaveCount(0);
  }
  await page.goto('/work?category=store-operations&lang=en', {waitUntil: 'networkidle'});
  await expect(page.locator('.pf-index .social-media-card')).toHaveCount(0);
});
