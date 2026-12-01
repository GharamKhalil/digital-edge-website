// المرحلة 07: أقسام الرئيسية — وظيفة مختلفة لكل قسم، ومحتوى من السجلات لا قوائم موازية.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {loadTs} from './load-ts.mjs';

const home = fs.readFileSync('features/home/Home.tsx', 'utf8');
const read = file => fs.readFileSync(file, 'utf8');

test('home order follows the plan journey: intro, proof, services, industries, decision, trust, request', () => {
  const order = ['<Hero', '<CompanyIntro', '<PortfolioShowcase', '<ServicesShowcase', '<IndustriesPreview', '<ServiceFinder', '<FeaturedWork', '<WhyEdge', '<ProcessSummary', '<Technologies', '<FaqPreview', '<ContactPrompt'];
  let position = -1;
  for (const tag of order) {
    const next = home.indexOf(tag);
    assert.ok(next > position, tag + ' in order');
    position = next;
  }
  // قسمان كانا يعرضان الخدمات الست نفسها أُدمجا في قسم واحد للخدمات الثماني.
  assert.doesNotMatch(home, /ServicesPreview|ServiceGallery/);
  assert.equal(fs.existsSync('features/home/sections/ServicesPreview.tsx'), false);
  assert.equal(fs.existsSync('features/home/middle/ServiceGallery.tsx'), false);
  assert.doesNotMatch(read('features/home/content.ts'), /featuredServices/);
});

test('the services section lists all eight services from the registry, grouped by track, with no hard-coded names', () => {
  const source = read('features/home/sections/ServicesShowcase.tsx');
  assert.match(source, /serviceGroups/);
  assert.match(source, /serviceById|serviceCatalog/);
  const {serviceCatalog} = loadTs(new URL('../content/catalog/services.ts', import.meta.url));
  for (const service of serviceCatalog) assert.doesNotMatch(source, new RegExp(service.shortName.ar), service.id + ' name is not hard-coded');
});

test('the industries section reads the four sectors from the registry and links to their sections', () => {
  const source = read('features/home/sections/IndustriesPreview.tsx');
  assert.match(source, /sectorCatalog/);
  assert.match(source, /sectorHref/);
  assert.doesNotMatch(source, /المصانع|Factories/);
});

test('closing call to action and footer follow the plan', () => {
  const cta = read('features/home/sections/ContactPrompt.tsx');
  assert.match(cta, /home.contactPrompt./);
  assert.match(read('locales/ar.json'), /مشروعك القادم يبدأ هنا/);
  assert.match(cta, /\/project-builder/);
  const footer = loadTs(new URL('../config/footer.ts', import.meta.url));
  const {serviceCatalog} = loadTs(new URL('../content/catalog/services.ts', import.meta.url));
  assert.deepEqual([...footer.footerContent.featuredServices], serviceCatalog.map(service => service.id), 'footer services come from the registry');
  assert.ok(footer.footerContent.explore.some(item => item.url === '/industries'), 'footer links the industries page');
  assert.match(read('shared/site/Footer.tsx'), /new Date\(\)\.getFullYear\(\)/);
});

test('scroll reveals finish in real time even when frames are delayed', () => {
  const reveal = read('animations/Reveal.tsx');
  assert.match(reveal, /settleOnTime/);
});

test('leftover home section files that nothing imports are removed', () => {
  for (const file of ['Automation', 'BusinessSolutions', 'ExperienceLab', 'Expertise', 'Goals', 'Journey', 'ServiceStrip'])
    assert.equal(fs.existsSync('features/home/sections/' + file + '.tsx'), false, file);
});
