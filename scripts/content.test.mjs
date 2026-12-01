// المرحلة 10: المحتوى والترجمة وSEO — عقد اللغتين، لا مبالغات، نطاق كل خدمة، وبيانات وصفية ثنائية اللغة لكل صفحة.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {bilingualProblems, inlinePairs, localeLeaves, localeProblems, messageKeysUsed, sourceFiles} from './i18n-scan.mjs';
import {loadTs} from './load-ts.mjs';

const load = file => loadTs(new URL('../' + file, import.meta.url));
const {serviceCatalog, serviceScope} = load('content/catalog/services.ts');
const {sectorCatalog} = load('content/catalog/sectors.ts');
const {portfolioProjects} = load('content/portfolio/projects.ts');
const {faqs, faqCategories} = load('content/faqs.ts');
const {articles} = load('content/articles.ts');
const {pageSeo} = load('content/seo.ts');
const seo = load('lib/seo.ts');

const locales = {ar: JSON.parse(fs.readFileSync('locales/ar.json', 'utf8')), en: JSON.parse(fs.readFileSync('locales/en.json', 'utf8'))};

test('interface text lives in locales/ar.json and locales/en.json with matching keys, placeholders and scripts', () => {
  assert.ok(localeLeaves(locales.en).length > 700, 'translation files hold the interface text');
  assert.deepEqual(localeProblems(locales.ar, locales.en), []);
});

test('components use translation keys that exist and contain no inline text pairs', () => {
  const keys = new Set(localeLeaves(locales.en).map(([key]) => key));
  const missing = [], inline = [];
  let used = 0;
  for (const file of sourceFiles(['app', 'features', 'shared', 'components', 'lib'])) {
    if (file.split(path.sep).includes('ui')) continue;
    const source = fs.readFileSync(file, 'utf8');
    for (const key of messageKeysUsed(source)) { used++; if (!keys.has(key)) missing.push(file + ': ' + key); }
    for (const pair of inlinePairs(source)) inline.push(file + ': ' + pair);
  }
  assert.ok(used > 600, 'found ' + used + ' translated texts');
  assert.deepEqual(missing, []);
  assert.deepEqual(inline, []);
});

test('the language is read from useSite, not inferred from a translation pair', () => {
  const offenders = sourceFiles().filter(file => /\bt\(\s*['"]ar['"]\s*,\s*['"]en['"]\s*\)/.test(fs.readFileSync(file, 'utf8')));
  assert.deepEqual(offenders, []);
});

test('content registries keep matching Arabic and English', () => {
  const problems = [
    ...bilingualProblems(serviceCatalog, 'services'),
    ...bilingualProblems(serviceScope, 'serviceScope'),
    ...bilingualProblems(sectorCatalog, 'sectors'),
    ...bilingualProblems(portfolioProjects, 'projects'),
    ...bilingualProblems(faqCategories, 'faqCategories'),
    ...bilingualProblems(faqs.map(item => ({q: {ar: item.q, en: item.qEn}, a: {ar: item.a, en: item.aEn}})), 'faqs'),
    ...bilingualProblems(articles.map(item => ({title: {ar: item.ar, en: item.en}, intro: {ar: item.intro, en: item.introEn}})), 'articles'),
    ...bilingualProblems(pageSeo, 'pageSeo'),
  ];
  assert.deepEqual(problems, []);
});

test('public copy makes no unsupported superlatives or guarantees', () => {
  // ألفاظ تعد بنتيجة أو تدّعي تفوقًا لا دليل عليه. "دون ضمان" و"لا نعد" صياغات نفي مسموحة.
  const banned = /(الأفضل|الأقوى|الأول في|رقم 1|الرائد[ةه]?\b|نضمن لك|مضمون[ةه]?|best[- ]in[- ]class|world[- ]class|industry[- ]leading|the best\b|number one|#1\b|(?<!not |no )guaranteed)/i;
  const hits = [];
  for (const file of [...sourceFiles(['content']), ...sourceFiles(['features', 'shared']).filter(file => !file.split(path.sep).includes('admin'))])
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, index) => { if (banned.test(line)) hits.push(file + ':' + (index + 1) + ' ' + line.match(banned)[0]); });
  assert.deepEqual(hits, []);
});

test('each service states what is delivered and what is agreed before work starts', () => {
  for (const service of serviceCatalog) {
    const scope = serviceScope[service.id];
    assert.ok(scope, service.id);
    assert.ok(scope.deliverables.ar.length >= 3, service.id + ' deliverables');
    assert.ok(scope.agreedFirst.ar.length >= 3, service.id + ' agreed first');
    assert.equal(scope.deliverables.ar.length, scope.deliverables.en.length, service.id);
    assert.equal(scope.agreedFirst.ar.length, scope.agreedFirst.en.length, service.id);
  }
  assert.deepEqual(Object.keys(serviceScope).sort(), serviceCatalog.map(service => service.id).sort());
});

test('media services describe their own delivery steps, not software build steps', () => {
  for (const id of ['design', 'social-media', 'store-operations'])
    assert.ok(!serviceCatalog.find(service => service.id === id).phases.en.includes('Build & test'), id);
});

test('the page SEO registry has a unique title and description per page and language', () => {
  const entries = Object.entries(pageSeo);
  assert.ok(entries.length >= 20, entries.length + ' pages');
  for (const lang of ['ar', 'en']) {
    const titles = entries.map(([, page]) => page.title[lang]);
    const descriptions = entries.map(([, page]) => page.description[lang]);
    assert.equal(new Set(titles).size, titles.length, lang + ' titles are unique');
    assert.equal(new Set(descriptions).size, descriptions.length, lang + ' descriptions are unique');
    for (const [route, page] of entries) {
      const length = page.description[lang].length;
      assert.ok(length >= 40 && length <= 180, route + ' ' + lang + ' description length ' + length);
    }
  }
  for (const route of Object.keys(pageSeo)) assert.match(route, /^\/[a-z0-9/-]*$/, route);
});

const page = {path: '/work', title: {ar: 'أعمالنا', en: 'Our work'}, description: {ar: 'وصف عربي', en: 'An English description'}};

test('metadata follows the page language, with canonical and hreflang only for a confirmed domain', () => {
  const en = seo.buildMetadata({...page, lang: 'en', siteUrl: 'https://example.com'});
  assert.equal(en.title, 'Our work');
  assert.equal(en.description, 'An English description');
  assert.equal(String(en.metadataBase), 'https://example.com/');
  assert.equal(en.alternates.canonical, '/work?lang=en');
  assert.deepEqual(en.alternates.languages, {ar: '/work', en: '/work?lang=en', 'x-default': '/work'});
  assert.equal(en.openGraph.locale, 'en_US');
  assert.deepEqual(en.openGraph.alternateLocale, ['ar_SA']);
  assert.equal(en.openGraph.url, '/work?lang=en');
  assert.equal(en.openGraph.siteName, 'DIGITAL EDGE');
  assert.equal(en.openGraph.images[0].url, seo.DEFAULT_SHARE_IMAGE);
  assert.equal(en.twitter.card, 'summary_large_image');
  assert.equal(en.robots, undefined);

  const ar = seo.buildMetadata({...page, lang: 'ar', siteUrl: 'https://example.com', image: '/assets/web.webp', index: false});
  assert.equal(ar.title, 'أعمالنا');
  assert.equal(ar.alternates.canonical, '/work');
  assert.equal(ar.openGraph.locale, 'ar_SA');
  assert.equal(ar.openGraph.images[0].url, '/assets/web.webp');
  assert.deepEqual(ar.robots, {index: false, follow: true});

  const unknown = seo.buildMetadata({...page, lang: 'en', siteUrl: null});
  assert.equal(unknown.alternates, undefined);
  assert.equal(unknown.metadataBase, undefined);
  assert.equal(unknown.openGraph.url, undefined);
  assert.equal(unknown.openGraph.images, undefined);
  assert.equal(unknown.openGraph.title, 'Our work');

  assert.deepEqual(seo.buildMetadata({...page, path: '/', lang: 'en', siteUrl: null, absoluteTitle: true}).title, {absolute: 'Our work'});
});

test('the page language comes from ?lang and defaults to Arabic', () => {
  assert.equal(seo.languageFrom({lang: 'en'}), 'en');
  assert.equal(seo.languageFrom({lang: ['en', 'ar']}), 'en');
  assert.equal(seo.languageFrom({lang: 'fr'}), 'ar');
  assert.equal(seo.languageFrom(undefined), 'ar');
  assert.equal(seo.localizedPath('/', 'en'), '/?lang=en');
  assert.equal(seo.localizedPath('/services/web', 'ar'), '/services/web');
});

test('every public page takes its metadata from the shared bilingual helper', () => {
  const pages = [];
  const walk = dir => { for (const entry of fs.readdirSync(dir, {withFileTypes: true})) { const file = path.join(dir, entry.name); if (entry.isDirectory()) walk(file); else if (entry.name === 'page.tsx') pages.push(file); } };
  walk('app');
  const offenders = [];
  for (const file of pages) {
    const parts = file.split(path.sep);
    if (parts.includes('admin') || parts.includes('design-system')) continue; // غير مفهرسة وعربية للمالكة
    const source = fs.readFileSync(file, 'utf8');
    if (/export const metadata\s*=/.test(source) || !/(staticPageMetadata|pageMetadata)\(/.test(source)) offenders.push(file);
  }
  assert.deepEqual(offenders, []);
  const notFound = fs.readFileSync('app/not-found.tsx', 'utf8');
  assert.match(notFound, /index: false/);
});

test('the sitemap lists both languages for each page', () => {
  const source = fs.readFileSync('app/sitemap.xml/route.ts', 'utf8');
  assert.match(source, /xmlns:xhtml/);
  assert.match(source, /hreflang/);
  assert.match(source, /localizedPath\(/, 'English links are built like the page canonical');
});
