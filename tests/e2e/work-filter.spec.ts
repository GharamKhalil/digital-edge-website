import { expect, test } from '@playwright/test';
import { systemExamples } from '../../content/portfolio/system-examples';
import { websiteExamples } from '../../content/portfolio/website-examples';
import { services } from '../../content/services';

test('work filters search the applied portfolio without displaying the retired sample cards', async ({ page }) => {
  for (const lang of ['ar', 'en'] as const) {
    await page.goto('/work?lang=' + lang, { waitUntil: 'domcontentloaded' });
    const gallery = page.locator('.pf-index');
    await expect(gallery.locator('.work-tools')).toHaveCount(1);
    for (const image of ['store.webp', 'systems.webp', 'mobile.webp', 'ai.webp']) {
      await expect(page.locator(`.project-card img[src$="/${image}"]`)).toHaveCount(0);
    }

    const systemsLabel = services.find(service => service.slug === 'business-systems')![lang];
    await expect(async () => {
      await gallery.getByRole('button', { name: systemsLabel, exact: true }).click();
      await expect(page).toHaveURL(/category=business-systems/, { timeout: 2000 });
    }).toPass({ timeout: 30000 });
    await expect(gallery.locator('.pf-project-row')).toHaveCount(systemExamples.length);
    await gallery.locator('input[type="search"]').fill('Edara');
    await expect(page).toHaveURL(/q=Edara/);
    await expect(gallery.locator('.pf-project-row')).toHaveCount(1);
    await expect(gallery).toContainText(systemExamples[0].name[lang]);
    expect(new URL(page.url()).searchParams.get('lang')).toBe(lang);
    await gallery.locator('input[type="search"]').fill('');
    await expect(gallery.locator('.pf-project-row')).toHaveCount(systemExamples.length);

    await page.goto('/work?lang=' + lang + '&category=business-systems&q=Edara', { waitUntil: 'domcontentloaded' });
    await expect(gallery.locator('.pf-project-row')).toHaveCount(1);
    await expect(gallery).toContainText(systemExamples[0].name[lang]);
    await expect(gallery).not.toContainText(systemExamples[1].name[lang]);
    await expect(gallery.locator('input[type="search"]')).toHaveValue('Edara');
    await expect(gallery.locator('.pills button[aria-pressed="true"]')).toContainText(lang === 'ar' ? 'الأنظمة' : 'Systems');

    await page.goto('/work?lang=' + lang + '&category=websites&sort=latest', { waitUntil: 'domcontentloaded' });
    await expect(gallery.locator('.pf-project-row')).toHaveCount(websiteExamples.length);
    await expect(gallery.locator('.pf-project-row').first()).toContainText(websiteExamples[websiteExamples.length - 1].name[lang]);
    await expect(gallery.locator('select')).toHaveValue('latest');

    await page.goto('/work?lang=' + lang + '&q=unmatched-work-query-2097', { waitUntil: 'domcontentloaded' });
    await expect(gallery.locator('.pf-project-row')).toHaveCount(0);
    await expect(gallery.locator('.empty-state')).toBeVisible();
  }
});
