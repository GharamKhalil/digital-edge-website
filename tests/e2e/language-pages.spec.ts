import {test, expect} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import {serviceCatalog} from '../../content/catalog/services';
import {sectorCatalog} from '../../content/catalog/sectors';
import {portfolioProjects} from '../../content/portfolio/projects';
import {sampleProjects} from '../../content/projects';
import {articles} from '../../content/articles';
import {demoMeta} from '../../features/demos/demoMeta';

const walk = (directory: string): string[] => fs.readdirSync(directory, {withFileTypes:true}).flatMap(entry => {
  const file = path.join(directory, entry.name);
  return entry.isDirectory() ? walk(file) : [file];
});
const staticRoutes = walk('app').filter(file => file.endsWith('page.tsx') && !file.includes('[')).map(file =>
  '/' + path.relative('app', path.dirname(file)).split(path.sep).filter(part => part && !/^\(.+\)$/.test(part)).join('/'));
const routes = [...new Set([
  ...staticRoutes,
  ...serviceCatalog.map(item => '/services/' + item.slug),
  ...sectorCatalog.map(item => '/industries/' + item.id),
  ...portfolioProjects.map(item => '/work/concepts/' + item.slug),
  ...portfolioProjects.filter(item => item.status === 'live' && item.demo).map(item => '/demos/' + item.slug),
  ...sampleProjects.filter(item => item.published && !item.archived).map(item => '/work/' + item.slug),
  ...articles.map(item => '/insights/' + item.slug),
  ...Object.keys(demoMeta).map(slug => '/demos/' + slug),
])];

test('every available route serves its language and direction without detected hydration errors', async ({page}) => {
  test.setTimeout(900000);
  // لا تنتظر صور المعرض أو الإطارات التجريبية عند فحص اللغة والاتجاه فقط.
  await page.route('**/*', route => {
    const request = route.request();
    return ['image', 'media', 'font'].includes(request.resourceType()) || (request.isNavigationRequest() && request.frame() !== page.mainFrame())
      ? route.abort() : route.continue();
  });
  const hydrationErrors: string[] = [];
  page.on('pageerror', error => { if (/hydrat|server rendered|did not match/i.test(error.message)) hydrationErrors.push(error.message); });
  page.on('console', message => { if (message.type() === 'error' && /hydrat|server rendered|did not match/i.test(message.text())) hydrationErrors.push(message.text()); });
  for (const route of routes) for (const lang of ['ar', 'en'] as const) {
    const response = await page.goto(route + '?lang=' + lang, {waitUntil:'domcontentloaded'});
    expect(response?.status(), route + ' ' + lang).toBe(200);
    await expect(page.locator('html'), route).toHaveAttribute('lang', lang);
    await expect(page.locator('html'), route).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    const site = page.locator('.site');
    if (await site.count()) {
      await expect(site, route).toHaveClass(new RegExp('\\b' + lang + '\\b'));
      await expect(page.locator('.me-desktop-nav'), route).toHaveAttribute('aria-label', lang === 'ar' ? 'التنقل الرئيسي' : 'Main navigation');
      await expect(page.locator('.me-header-brand'), route).toHaveAttribute('href', lang === 'ar' ? '/' : '/?lang=en');
    } else {
      await expect(page.locator('.demo-shell'), route).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    }
    expect(hydrationErrors, route + ' ' + lang).toEqual([]);
  }
});
