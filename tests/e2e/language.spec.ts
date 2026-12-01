import {expect, test} from '@playwright/test';

test('server, hydration, navigation and reload agree on language', async ({page, context, request}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  for (const [lang, dir, nav, home] of [['ar','rtl','التنقل الرئيسي','الرئيسية'], ['en','ltr','Main navigation','Home']]) {
    const url = `/?lang=${lang}`;
    const response = await request.get(url);
    const html = await response.text();
    expect(html).toContain(`<html lang="${lang}" dir="${dir}"`);
    expect(html).toContain(`aria-label="${nav}"`);
    await page.goto(url, {waitUntil: 'load'});
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('html')).toHaveAttribute('dir', dir);
    await expect(page.locator('.site')).toHaveClass(new RegExp(`\\b${lang}\\b`));
    await expect(page.locator('.me-desktop-nav')).toHaveAttribute('aria-label', nav);
    await expect(page.locator('.me-nav-link').first()).toHaveText(home);
    await page.reload({waitUntil: 'load'});
    await expect(page.locator('.me-desktop-nav')).toHaveAttribute('aria-label', nav);
    await page.locator('.me-nav-link[href^="/about"]').first().click();
    await expect(page).toHaveURL(/\/about/);
    await expect(page.locator('.me-desktop-nav')).toHaveAttribute('aria-label', nav);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
  }
  await context.addCookies([{name:'digital-edge-language', value:'en', url:process.env.E2E_BASE_URL||'http://127.0.0.1:5173'}]);
  await page.goto('/about', {waitUntil:'load'});
  await expect(page).toHaveURL(/lang=en/);
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await page.goto('/about?lang=ar', {waitUntil:'load'});
  await expect(page.locator('html')).toHaveAttribute('lang','ar');
  await page.locator('.me-language').click();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  expect(errors.filter(error => /hydrat|server rendered|did not match/i.test(error))).toEqual([]);
});

test('an old localStorage preference is migrated before showing the page', async ({browser}) => {
  const context = await browser.newContext();
  await context.addInitScript(() => localStorage.setItem('digital-edge-language', 'en'));
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/about', {waitUntil:'load'}).catch(error => {
    if (!/NS_BINDING_ABORTED|ERR_ABORTED/.test(String(error))) throw error;
  });
  await expect(page).toHaveURL(/lang=en/);
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect(page.locator('.me-desktop-nav')).toHaveAttribute('aria-label','Main navigation');
  expect(errors.filter(error => /hydrat|server rendered|did not match/i.test(error))).toEqual([]);
  await context.close();
});

test('the home entrance remains settled when JavaScript is disabled', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled: false});
  const page = await context.newPage();
  await page.goto('/?lang=en', {waitUntil:'load'});
  const word = page.locator('.hero-word').first();
  await expect(word).toHaveCSS('transform', 'none');
  await expect(word).toHaveCSS('opacity', '1');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await context.close();
});

test('an explicit language remains selected without JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled: false});
  await context.addCookies([{name:'digital-edge-language', value:'en', url:process.env.E2E_BASE_URL||'http://127.0.0.1:5173'}]);
  const page = await context.newPage();
  await page.goto('/?lang=ar', {waitUntil:'domcontentloaded'});
  await page.goto('/about', {waitUntil:'domcontentloaded'});
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await page.goto('/?lang=en', {waitUntil:'domcontentloaded'});
  await page.goto('/about', {waitUntil:'domcontentloaded'});
  await expect(page).toHaveURL(/lang=en/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await context.close();
});

test('reduced motion removes the entrance offset before hydration', async ({browser}) => {
  const context = await browser.newContext({reducedMotion:'reduce'});
  await context.route('**/*', route => route.request().resourceType() === 'script' ? route.abort() : route.continue());
  const page = await context.newPage();
  await page.goto('/?lang=en', {waitUntil:'load'});
  await expect(page.locator('.hero-word').first()).toHaveCSS('transform', 'none');
  await expect(page.locator('.hero-word').first()).toHaveCSS('opacity', '1');
  await context.close();
});

test('the saved dark theme is applied before React hydration', async ({browser}) => {
  const context = await browser.newContext();
  await context.addInitScript(() => localStorage.setItem('manufacturing-edge-theme', 'dark'));
  await context.route('**/*', route => route.request().resourceType() === 'script' ? route.abort() : route.continue());
  const page = await context.newPage();
  await page.goto('/about?lang=en', {waitUntil:'load'});
  // السكربت المضمن في <head> يضبط الوضع قبل أول رسم وقبل React.
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(7, 19, 31)');
  await context.close();
});
