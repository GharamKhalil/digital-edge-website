import {expect, test, type Locator} from '@playwright/test';

const source = '/assets/portfolio/websites/jamalak-factory.png';

async function expectCropped(image: Locator) {
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute('src', source);
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  const dimensions = await image.evaluate((img: HTMLImageElement) => ({
    width: img.clientWidth,
    height: img.clientHeight,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    fit: getComputedStyle(img).objectFit,
    position: getComputedStyle(img).objectPosition,
  }));
  expect(dimensions.naturalWidth).toBe(1024);
  expect(dimensions.naturalHeight).toBe(1536);
  expect(Math.abs(dimensions.width / dimensions.height - 1.5)).toBeLessThan(.02);
  expect(dimensions.fit).toBe('cover');
  expect(dimensions.position).toBe('50% 0%');
}

for (const lang of ['ar', 'en']) for (const width of [390, 1440]) {
  test(`Jamalak uses the same crop everywhere ${lang} ${width}`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto(`/?lang=${lang}`, {waitUntil: 'networkidle'});
    const stage = page.locator('.pf-showcase-cards');
    const stageImage = stage.locator(`img[src="${source}"]`);
    await expectCropped(stageImage);
    const stageButton = stage.locator('.pf-showcase-card button').first();
    await stageButton.focus();
    await page.keyboard.press('Enter');
    await expectCropped(page.locator('dialog.project-frame-lightbox[open] img'));
    await page.keyboard.press('Escape');

    const carousel = page.locator('.home-featured .work-carousel');
    await carousel.scrollIntoViewIfNeeded();
    await carousel.locator('.work-controls button').first().click();
    const featured = carousel.locator('.featured-card.is-featured');
    await expectCropped(featured.locator('.featured-image img'));
    await expect(featured.locator('.featured-enlarge')).toHaveCount(0);
    await expect(featured.locator('.featured-image')).toHaveAttribute('href', /#example-jamalak-factory$/);

    await page.goto(`/services/websites?lang=${lang}`, {waitUntil: 'networkidle'});
    await expectCropped(page.locator(`.pf-svc-stack img[src="${source}"]`));
    const serviceButton = page.locator('#projects .pf-project-row').first().locator('button');
    await expectCropped(serviceButton.locator('img'));
    await serviceButton.click();
    await expectCropped(page.locator('dialog.project-frame-lightbox[open] img'));
    await page.keyboard.press('Escape');

    await page.goto(`/work?category=websites&lang=${lang}`, {waitUntil: 'networkidle'});
    const workButton = page.locator('.pf-index-group .pf-website-project-row').first().locator('button');
    await expectCropped(workButton.locator('img'));
    await workButton.click();
    await expectCropped(page.locator('dialog.project-frame-lightbox[open] img'));
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });
}
