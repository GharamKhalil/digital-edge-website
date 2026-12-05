// اختبارات الإطلاق (2026-12): تبديل اللغة الكامل كما طلبته المالكة، ونموذجا بدء المشروع والتواصل، والمساعد.
// تعمل على خادم تطوير محلي ببريد في وضع log (لا رسائل حقيقية): E2E_BASE_URL=http://127.0.0.1:5199
import {expect, test, type Page} from '@playwright/test';

/** نصوص عربية ظاهرة داخل الهيدر والمحتوى (للتأكد أن الصفحة الإنجليزية لم تبقَ عربية). */
async function visibleArabic(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const found: string[] = [];
    const walker = document.createTreeWalker(document.querySelector('.site') ?? document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? '';
      const parent = node.parentElement;
      if (!text || !/[؀-ۿ]/.test(text) || !parent) continue;
      if (parent.closest('.me-language, [hidden], .sr-only, dialog:not([open])')) continue;
      const style = getComputedStyle(parent);
      if (style.display === 'none' || style.visibility === 'hidden' || !parent.getClientRects().length) continue;
      found.push(text.slice(0, 60));
    }
    return found;
  });
}

async function expectLanguage(page: Page, lang: 'ar' | 'en') {
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
  await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  await expect(page.locator('.site')).toHaveClass(new RegExp(`\\b${lang}\\b`));
  await expect(page.locator('.me-desktop-nav')).toHaveAttribute('aria-label', lang === 'ar' ? 'التنقل الرئيسي' : 'Main navigation');
  await expect(page.locator('.me-language')).toHaveText(lang === 'ar' ? 'EN' : 'ع');
  const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily + ' | ' + getComputedStyle(document.querySelector('.site')!).fontFamily);
  expect(font.toLowerCase()).toContain(lang === 'ar' ? 'plex' : 'manrope');
  if (lang === 'en') expect(font.toLowerCase()).not.toContain('plex');
  if (lang === 'en') expect(await visibleArabic(page), 'English page shows no Arabic text').toEqual([]);
}

/** ينتظر حتى يربط React معالجاته بالعنصر (بعد الترطيب)، فلا تضيع الكتابة أو النقر المبكر. */
async function ready(page: Page, selector: string) {
  await expect.poll(() => page.locator(selector).first().evaluate(element => Object.keys(element).some(key => key.startsWith('__reactProps'))), {timeout: 30000}).toBe(true);
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !/favicon|Failed to load resource/.test(message.text())) errors.push(message.text()); });
  return errors;
}

for (const [from, to] of [['ar', 'en'], ['en', 'ar']] as const) {
  test(`language switch ${from} → ${to} persists across pages, reload and a browser restart`, async ({browser}) => {
    const context = await browser.newContext({viewport: {width: 1440, height: 900}});
    if (from === 'en') await context.addCookies([{name: 'digital-edge-language', value: 'en', url: test.info().project.use.baseURL!}]);
    const page = await context.newPage();
    const errors = collectErrors(page);
    // 1) فتح الموقع باللغة الأولى.
    await page.goto('/', {waitUntil: 'load'});
    await ready(page, '.me-header');
    await expectLanguage(page, from);
    // 2) الضغط على زر اللغة: كل النصوص تتحول.
    await page.locator('.me-language').click();
    await page.waitForURL(new RegExp(`lang=${to}`));
    await expectLanguage(page, to);
    // 3) صفحة الخدمات من القائمة (تنقل داخلي).
    await page.locator('.me-nav-link[href^="/services"]').first().click();
    await page.waitForURL(/\/services/);
    await expectLanguage(page, to);
    await expect(page.locator('h1').first()).not.toBeEmpty();
    // 4) صفحة الأعمال.
    await page.locator('.me-nav-link[href^="/work"]').first().click();
    await page.waitForURL(/\/work/);
    await expectLanguage(page, to);
    // 5) تحديث الصفحة.
    await page.reload({waitUntil: 'load'});
    await expectLanguage(page, to);
    // 6) إغلاق المتصفح وفتحه من جديد بالـ Cookie المحفوظ (Max-Age سنة).
    const state = await context.storageState();
    expect(state.cookies.find(cookie => cookie.name === 'digital-edge-language')?.value).toBe(to);
    await context.close();
    const reopened = await browser.newContext({storageState: state, viewport: {width: 1440, height: 900}});
    const again = await reopened.newPage();
    // 7) رابط بلا لغة يفتح باللغة المحفوظة.
    await again.goto('/', {waitUntil: 'load'});
    await expectLanguage(again, to);
    await again.goto('/about', {waitUntil: 'load'});
    await expectLanguage(again, to);
    expect(errors.filter(error => /hydrat|did not match|server rendered/i.test(error))).toEqual([]);
    await reopened.close();
  });
}

test('direct links with ?lang=en work and the mobile menu follows the language', async ({browser}) => {
  const context = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
  const page = await context.newPage();
  await page.goto('/process?lang=en', {waitUntil: 'load'});
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('.me-menu-toggle').click();
  await expect(page.locator('#me-mobile-navigation')).toHaveAttribute('aria-label', 'Mobile navigation');
  expect(await visibleArabic(page)).toEqual([]);
  await context.close();
});

test('the contact form validates fields, then sends and confirms only after the server accepts', async ({page}) => {
  await page.goto('/contact', {waitUntil: 'load'});
  await ready(page, 'form.inquiry-form');
  const form = page.locator('form.inquiry-form');
  await form.getByRole('button', {name: /أرسل طلبك/}).click();
  await expect(form.locator('.field-error').first()).toBeVisible();
  await expect(form.locator('[aria-invalid="true"]').first()).toBeFocused();
  await form.locator('[data-field="name"]').fill('اختبار QA');
  await form.locator('[data-field="email"]').fill('not-an-email');
  await form.locator('[data-field="service"]').selectOption('websites');
  await form.locator('[data-field="details"]').fill('أحتاج موقعًا تعريفيًا لشركتي باللغتين.');
  await form.locator('summary').click();
  await form.locator('[data-field="phone"]').fill('12');
  await form.locator('[data-field="consent"]').check();
  await form.getByRole('button', {name: /أرسل طلبك/}).click();
  await expect(form.locator('[data-field="email"]')).toHaveAttribute('aria-invalid', 'true');
  await expect(form.getByText('أدخل بريدًا إلكترونيًا صحيحًا')).toBeVisible();
  await expect(form.getByText('أدخل رقم تواصل صحيحًا')).toBeVisible();
  await form.locator('[data-field="email"]').fill('qa@example.test');
  await form.locator('[data-field="phone"]').fill('0501234567');
  // الإرسال المزدوج: نقرتان سريعتان = طلب واحد.
  let requests = 0;
  page.on('request', request => { if (request.url().endsWith('/api/inquiries') && request.method() === 'POST') requests++; });
  await page.waitForTimeout(2600);
  const button = form.getByRole('button', {name: /أرسل طلبك/});
  // نقرتان في اللحظة نفسها (أسوأ حالة للإرسال المزدوج).
  await button.evaluate(element => { (element as HTMLButtonElement).click(); (element as HTMLButtonElement).click(); });
  await expect(page.getByRole('status').filter({hasText: 'وصلت رسالتك إلى فريقنا'})).toBeVisible({timeout: 20000});
  await expect(page.getByText('وضع التطوير المحلي')).toBeVisible();
  expect(requests).toBe(1);
});

test('a failed send shows a retry and keeps every entry', async ({page}) => {
  await page.route('**/api/inquiries', route => route.fulfill({status: 503, contentType: 'application/json', body: JSON.stringify({code: 'email_unavailable'})}));
  await page.goto('/contact?lang=en', {waitUntil: 'load'});
  await ready(page, 'form.inquiry-form');
  const form = page.locator('form.inquiry-form');
  await form.locator('[data-field="name"]').fill('QA Tester');
  await form.locator('[data-field="email"]').fill('qa@example.test');
  await form.locator('[data-field="service"]').selectOption('design');
  await form.locator('[data-field="details"]').fill('Please design a logo and brand guide.');
  await form.locator('[data-field="consent"]').check();
  await form.getByRole('button', {name: /Send request/}).click();
  await expect(form.getByRole('alert')).toContainText('The sending service is not available right now');
  await expect(form.getByRole('button', {name: /Try again/})).toBeVisible();
  await expect(form.locator('[data-field="details"]')).toHaveValue('Please design a logo and brand guide.');
  await expect(form.locator('a[href^="https://wa.me/"]')).toBeVisible();
  await expect(page.getByText('Your message reached our team')).toHaveCount(0);
});

test('the project builder walks four steps and sends every answer', async ({page}) => {
  let payload: Record<string, unknown> = {};
  page.on('request', request => { if (request.url().endsWith('/api/inquiries') && request.method() === 'POST') { const match = /name="data"\r\n\r\n([\s\S]*?)\r\n--/.exec(request.postData() ?? ''); if (match) payload = JSON.parse(match[1]); } });
  await page.goto('/project-builder', {waitUntil: 'load'});
  await ready(page, 'form.inquiry-form');
  const form = page.locator('form.inquiry-form');
  await form.getByRole('button', {name: /الخطوة التالية/}).click();
  await expect(form.getByText('اختر الخدمة المطلوبة')).toBeVisible();
  await form.locator('[data-field="service"]').selectOption('mobile-apps');
  await form.locator('select').nth(1).selectOption('customers');
  await form.getByRole('button', {name: 'تطوير مشروع قائم'}).click();
  await form.getByRole('button', {name: /الخطوة التالية/}).click();
  await form.getByLabel('إشعارات').check();
  await form.locator('[data-field="details"]').fill('تطبيق حجز مواعيد لصالون مع إشعارات للعملاء.');
  await form.getByPlaceholder('يمكنك كتابة: أحتاج تقديرًا').fill('أحتاج تقديرًا');
  await form.getByPlaceholder('مثال: خلال ٣ أشهر').fill('قبل رمضان');
  await form.getByRole('button', {name: /الخطوة التالية/}).click();
  await form.locator('[data-field="name"]').fill('سارة');
  await form.locator('[data-field="email"]').fill('sara@example.test');
  await form.locator('[data-field="phone"]').fill('+966 50 123 4567');
  await form.getByRole('button', {name: /الخطوة التالية/}).click();
  await expect(form.locator('.brief-summary')).toContainText('تطوير تطبيقات الجوال');
  await expect(form.locator('.brief-summary')).toContainText('إشعارات');
  await form.locator('[data-field="consent"]').check();
  await page.waitForTimeout(1500);
  await form.getByRole('button', {name: /أرسل طلبك/}).click();
  await expect(page.getByText('وصل طلب مشروعك إلى فريقنا.')).toBeVisible({timeout: 20000});
  expect(payload).toMatchObject({kind: 'project', service: 'mobile-apps', audience: 'customers', stage: 'existing', features: ['notifications'], budget: 'أحتاج تقديرًا', timeline: 'قبل رمضان', phone: '+966 50 123 4567', lang: 'ar'});
});

test('the assistant answers from the knowledge base, shows typing, and offers WhatsApp when it does not know', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/legal/privacy', {waitUntil: 'load'});
  await ready(page, '.assistant-robot');
  // المشغّل يختفي فوق الأزرار والروابط؛ ننزل حتى يظهر في مساحة فارغة (كما في site.spec.ts).
  const launcher = page.locator('.assistant-launcher:not([inert]) .assistant-robot');
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height && !await launcher.isVisible(); y += 250) {
    await page.evaluate(position => window.scrollTo({top: position, behavior: 'instant'}), y);
    await page.waitForTimeout(80);
  }
  await launcher.click();
  const dialog = page.locator('dialog.assistant-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.assistant-starters button').first()).toBeVisible();
  await dialog.locator('#assistant-input').fill('هل تطورون تطبيقات الجوال؟');
  await dialog.locator('#assistant-input').press('Enter');
  await expect(dialog.locator('.assistant-message').last()).toContainText('Android', {timeout: 15000});
  await dialog.locator('#assistant-input').fill('وكم يستغرق؟');
  await dialog.locator('#assistant-input').press('Enter');
  await expect(dialog.locator('.assistant-message').last()).toContainText('بخصوص تطوير تطبيقات الجوال', {timeout: 15000});
  await dialog.locator('#assistant-input').fill('هل تبيعون سيارات مستعملة؟');
  await dialog.locator('#assistant-input').press('Enter');
  const unknown = dialog.locator('.assistant-message.is-unknown').last();
  await expect(unknown).toContainText('لم أتمكن من العثور على إجابة دقيقة', {timeout: 15000});
  const whatsapp = unknown.locator('a.assistant-whatsapp');
  await expect(whatsapp).toHaveText(/تواصل معنا عبر واتساب/);
  const href = new URL(await whatsapp.getAttribute('href') ?? '');
  expect(href.origin + href.pathname).toBe('https://wa.me/966578450649');
  expect(href.searchParams.get('text')).toContain('هل تبيعون سيارات مستعملة؟');
  await unknown.getByRole('button', {name: 'أرسل سؤالي للفريق'}).click();
  await expect(dialog.locator('.team-message-form textarea')).toHaveValue('هل تبيعون سيارات مستعملة؟');
});
