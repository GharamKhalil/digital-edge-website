import {expect, test} from '@playwright/test';
import {contactLinks} from '../../config/contact';
import {SERVICE_IDS} from '../../content/catalog/services';

for (const lang of ['ar', 'en'] as const) {
  for (const width of [390, 1440]) {
    test(`footer links and layout work in ${lang} at ${width}px`, async ({page}) => {
      await page.setViewportSize({width, height: 900});
      await page.goto(`/?lang=${lang}`, {waitUntil: 'domcontentloaded'});

      const footer = page.locator('#site-footer');
      await expect(footer).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

      const serviceLinks = footer.locator('a[href^="/services/"]');
      await expect(serviceLinks).toHaveCount(SERVICE_IDS.length);
      const servicePaths = await serviceLinks.evaluateAll(links => links.map(link => new URL((link as HTMLAnchorElement).href).pathname));
      expect(servicePaths).toEqual(SERVICE_IDS.map(id => `/services/${id}`));

      for (const path of ['/legal/privacy', '/legal/terms']) {
        const link = footer.locator(`a[href^="${path}"]`);
        await expect(link).toBeVisible();
        expect(new URL((await link.getAttribute('href'))!, 'http://localhost').searchParams.get('lang')).toBe(lang === 'en' ? 'en' : null);
      }

      // تحقق من القنوات المهيأة فعلًا، دون إنشاء حسابات اجتماعية افتراضية.
      const footerHrefs = await footer.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')));
      for (const channel of contactLinks()) expect(footerHrefs).toContain(channel.href);

      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
      const overflowingLinks = await footer.locator('a').evaluateAll(links => links.filter(link => {
        const rect = link.getBoundingClientRect();
        return rect.left < -1 || rect.right > window.innerWidth + 1;
      }).map(link => link.textContent?.trim()));
      expect(overflowingLinks).toEqual([]);

      const firstService = serviceLinks.first();
      await firstService.focus();
      await expect(firstService).toBeFocused();
      const outlineStyle = await firstService.evaluate(link => getComputedStyle(link).outlineStyle);
      expect(outlineStyle).not.toBe('none');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(new RegExp(`/services/${SERVICE_IDS[0]}(?:\\?|$)`));
      await expect(page.locator('html')).toHaveAttribute('lang', lang);

      await page.locator('#site-footer a[href^="/legal/privacy"]').click();
      await expect(page).toHaveURL(/\/legal\/privacy(?:\?|$)/);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
    });
  }
}
