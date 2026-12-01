// المرحلة 08: الصفحات الداخلية — عنوان ووصف لكل صفحة، صفحات القطاعات، المسار، سياسات بمسودة واضحة، لا محتوى مختلق.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {loadTs} from './load-ts.mjs';

const read = file => fs.readFileSync(file, 'utf8');
const {sectorCatalog, sectorHref, SECTOR_IDS} = loadTs(new URL('../content/catalog/sectors.ts', import.meta.url));
const {pageSeo} = loadTs(new URL('../content/seo.ts', import.meta.url));

test('four sector detail pages with bilingual challenges, linked from the registry', () => {
  assert.ok(fs.existsSync('app/industries/[slug]/page.tsx'));
  for (const sector of sectorCatalog) {
    assert.equal(sectorHref(sector.id), '/industries/' + sector.id);
    assert.ok(sector.challenges.ar.length >= 2 && sector.challenges.ar.length === sector.challenges.en.length, sector.id + ' challenges');
    for (const text of [...sector.challenges.ar, ...sector.challenges.en]) assert.ok(text.trim().length > 10);
  }
  assert.doesNotMatch(JSON.stringify(sectorCatalog), /امتثال|معتمد|compliant|certified|guarantee|نضمن/i);
  assert.deepEqual(sectorCatalog.map(sector => sector.id), [...SECTOR_IDS]);
});

test('every public page declares a title and a description', () => {
  const pages = ['app/page.tsx', 'app/about/page.tsx', 'app/services/page.tsx', 'app/services/[slug]/page.tsx', 'app/industries/page.tsx', 'app/industries/[slug]/page.tsx',
    'app/work/page.tsx', 'app/faq/page.tsx', 'app/contact/page.tsx', 'app/project-builder/page.tsx', 'app/insights/page.tsx', 'app/demos/page.tsx',
    'app/legal/privacy/page.tsx', 'app/legal/terms/page.tsx', 'app/legal/contracting/page.tsx', 'app/legal/support/page.tsx'];
  for (const page of pages) {
    const source = read(page);
    assert.match(source, /metadata|generateMetadata/, page + ' metadata');
    // منذ المرحلة 10 تأخذ الصفحات الثابتة عنوانها ووصفها من content/seo.ts باللغتين؛ نتبع الصفحة إلى مدخلها هناك.
    const route = source.match(/staticPageMetadata\('([^']+)'/)?.[1];
    if (route) for (const lang of ['ar', 'en']) assert.ok(pageSeo[route]?.title[lang] && pageSeo[route]?.description[lang], page + ' ' + lang + ' title and description');
    else assert.match(source, /description/, page + ' description');
  }
});

test('legal pages show a clear draft notice and stay out of search engines until approved', () => {
  assert.match(read('features/legal/Legal.tsx'), /مسودة/);
  assert.match(read('features/legal/Legal.tsx'), /legal-draft/);
  for (const slug of ['privacy', 'terms', 'contracting', 'support']) assert.match(read('app/legal/' + slug + '/page.tsx'), /index:\s*false/, slug + ' noindex');
});

test('about presents vision, mission and values; FAQ has search; 404 is bilingual inside the site', () => {
  // النصوص في locales؛ الصفحة تستخدم مفاتيحها.
  const about = read('features/about/About.tsx');
  for (const key of ['about.page.vision', 'about.page.mission', 'about.page.values']) assert.match(about, new RegExp(key.replaceAll('.', '\.')), key);
  const locales = read('locales/ar.json') + read('locales/en.json');
  for (const word of ['رؤيتنا', 'رسالتنا', 'قيمنا', 'Our vision', 'Our mission', 'Our values']) assert.match(locales, new RegExp(word), word);
  assert.match(read('features/faq/FaqPage.tsx'), /type="search"/);
  const notFound = read('app/not-found.tsx');
  assert.match(notFound, /Site/);
  assert.match(read('features/errors/NotFound.tsx'), /errors.notFound./);
  assert.match(read('locales/en.json'), /Page not found/);
});

test('breadcrumbs component is used on service, industry and legal pages', () => {
  assert.ok(fs.existsSync('shared/components/Breadcrumbs.tsx'));
  for (const file of ['features/portfolio/PortfolioPages.tsx', 'features/industries/IndustryDetail.tsx', 'features/legal/Legal.tsx']) assert.match(read(file), /Breadcrumbs/, file);
});
