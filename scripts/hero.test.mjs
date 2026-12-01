// المرحلة 06: محتوى واجهة البداية من الخطة والسجلات، دون أعمال أو أرقام مختلقة.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {loadTs} from './load-ts.mjs';

const hero = loadTs(new URL('../features/home/hero/content.ts', import.meta.url));
const {serviceCatalog} = loadTs(new URL('../content/catalog/services.ts', import.meta.url));

test('hero message and two calls to action follow the plan', () => {
  assert.deepEqual(hero.heroCopy.title, {ar: 'نبني مستقبل أعمالك رقميًا.', en: 'We engineer your digital future.'});
  assert.equal(hero.heroCopy.description.ar, 'نصمم ونطور ونشغّل حلولًا رقمية للمصانع والمتاجر والشركات والمنشآت الخدمية.');
  assert.match(hero.heroCopy.description.en, /factories, stores, companies and service organisations/);
  assert.equal(hero.heroCopy.primary.href, '/project-builder');
  assert.deepEqual(hero.heroCopy.primary.label, {ar: 'ابدأ مشروعك', en: 'Start a project'});
  assert.equal(hero.heroCopy.secondary.href, '/work');
  assert.deepEqual(hero.heroCopy.secondary.label, {ar: 'استكشف أعمالنا', en: 'Explore our work'});
  assert.ok(fs.existsSync('app/project-builder/page.tsx') && fs.existsSync('app/work/page.tsx'));
});

test('the rotating line covers the eight services once, in registry order, without abbreviations', () => {
  assert.deepEqual(hero.heroServiceLines.map(line => line.id), serviceCatalog.map(service => service.id));
  for (const line of hero.heroServiceLines) {
    for (const lang of ['ar', 'en']) {
      const text = line.text[lang];
      assert.ok(text.trim().split(/\s+/).length >= 2, line.id + ' ' + lang + ' is a phrase');
      assert.doesNotMatch(text, /[./]|etc|إلخ/, line.id + ' ' + lang + ' is not abbreviated');
    }
    assert.match(line.text.ar, /[؀-ۿ]/);
  }
  assert.equal(new Set(hero.heroServiceLines.map(line => line.text.ar)).size, 8);
  // قارئ الشاشة يسمع جملة واحدة تذكر الخدمات الثماني بالترتيب.
  for (const lang of ['ar', 'en']) {
    const label = hero.heroServicesLabel(lang);
    let position = -1;
    for (const line of hero.heroServiceLines) {
      const next = label.indexOf(line.text[lang], position + 1);
      assert.ok(next > position, lang + ' label keeps the order: ' + line.text[lang]);
      position = next;
    }
  }
});

test('every service has an illustrative hero showcase with real images on disk', () => {
  // تحديث الواجهة (2026-11-29): مشهد لكل خدمة بدل مشروع واحد؛ يبقى مصنفًا صراحة كتصور استعراضي لا مشروع عميل.
  assert.equal(hero.heroSlides.length, serviceCatalog.length);
  for (const slide of hero.heroSlides) {
    assert.ok(serviceCatalog.some(service => service.id === slide.id), slide.id);
    const showcase = slide.showcase;
    assert.equal(showcase.details.length, 2);
    for (const image of [showcase.screen, ...showcase.details]) assert.ok(fs.existsSync('public' + image), image + ' exists');
    assert.deepEqual(showcase.kind, {ar: 'تصور استعراضي للخدمة', en: 'Illustrative service concept'});
    assert.ok(showcase.name.ar && showcase.name.en && showcase.sector.ar && showcase.sector.en);
  }
});

test('the pre-paint motion flag is set only when motion is allowed, and never throws', async () => {
  const vm = await import('node:vm');
  const {motionInitScript} = loadTs(new URL('../animations/motion-init.ts', import.meta.url));
  for (const [reduce, expected] of [[false, 'ready'], [true, undefined]]) {
    const element = {dataset: {}};
    vm.runInNewContext(motionInitScript, {window: {matchMedia: query => ({matches: query.includes('no-preference') ? !reduce : reduce})}, document: {documentElement: element}});
    assert.equal(element.dataset.motion, expected);
  }
  const element = {dataset: {}};
  vm.runInNewContext(motionInitScript, {window: {}, document: {documentElement: element}});
  assert.equal(element.dataset.motion, undefined, 'no matchMedia: no start state');
  assert.match(fs.readFileSync('app/layout.tsx', 'utf8'), /motionInitScript/);
});

test('the hero start state only offsets or dims; main content never drops below 0.6 opacity', async () => {
  const postcss = (await import('postcss')).default;
  const root = postcss.parse(fs.readFileSync('features/home/hero/HomeHero.css', 'utf8'));
  const startRules = [];
  root.walkRules(rule => { if (rule.selector.includes('[data-motion=ready]')) startRules.push(rule); });
  assert.ok(startRules.length > 0, 'start state rules exist');
  for (const rule of startRules) {
    for (const selector of rule.selectors) assert.match(selector, /^\[data-motion=ready\] \.home-hero:not\(\[data-entered\]\)/, selector + ' is gated');
    rule.walkDecls(decl => {
      assert.ok(['transform', 'opacity', 'scale', 'translate'].includes(decl.prop), decl.prop + ' is visual only');
      if (decl.prop === 'opacity' && /hero-word|hero-description|hero-actions|hero-services/.test(rule.selector)) assert.ok(Number(decl.value) >= 0.6, rule.selector + ' opacity ' + decl.value);
    });
    assert.doesNotMatch(rule.toString(), /visibility|display:\s*none/);
  }
});


test('all eight service slides have distinct, existing local imagery and honest labels', () => {
  assert.deepEqual(hero.heroSlides.map(slide => slide.id), serviceCatalog.map(service => service.id));
  const assets = new Set();
  for (const {id, text, showcase} of hero.heroSlides) {
    assert.equal(showcase.details.length, 2, id);
    for (const image of [showcase.screen, ...showcase.details]) {
      assert.ok(fs.existsSync('public' + image), image);
      assert.ok(!assets.has(image), 'distinct image: ' + image);
      assets.add(image);
    }
    for (const lang of ['ar', 'en']) {
      assert.ok(text[lang] && showcase.name[lang] && showcase.sector[lang] && showcase.kind[lang]);
    }
    if (id !== 'websites') assert.equal(showcase.kind.en, 'Illustrative service concept');
  }
  assert.equal(assets.size, 24);
});
