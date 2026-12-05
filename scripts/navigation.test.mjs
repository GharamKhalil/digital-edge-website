// التنقل الرئيسي وقوائمه المنسدلة: كلها مشتقة من السجلات الموحدة (الخدمات والقطاعات والأعمال).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {loadTs} from './load-ts.mjs';

const {mainNavigation, contactNavigation} = loadTs(new URL('../content/navigation.ts', import.meta.url));
const {sectorCatalog, SECTOR_IDS, servicesForSector, sectorHref, sectorById} = loadTs(new URL('../content/catalog/sectors.ts', import.meta.url));
const {serviceCatalog} = loadTs(new URL('../content/catalog/services.ts', import.meta.url));
const {navigationMenus} = loadTs(new URL('../content/navigation-menus.ts', import.meta.url));
const {servicesWithPublicWork, projectsForService} = loadTs(new URL('../content/access.ts', import.meta.url));
const {sampleProjects} = loadTs(new URL('../content/projects.ts', import.meta.url));

const bilingual = (value, label) => {
  assert.ok(value.ar?.trim() && value.en?.trim(), label + ' needs Arabic and English');
};

test('main navigation follows the plan: six items, contact outside the main row', () => {
  assert.deepEqual(mainNavigation.map(item => item.url), ['/', '/about', '/services', '/industries', '/work', '/faq']);
  assert.deepEqual(mainNavigation.filter(item => item.menu).map(item => [item.url, item.menu]), [['/services', 'services'], ['/industries', 'industries'], ['/work', 'work']]);
  for (const item of [...mainNavigation, contactNavigation]) {
    bilingual(item, item.url);
    assert.ok(fs.existsSync('app' + (item.url === '/' ? '' : item.url) + '/page.tsx'), item.url + ' has a page');
  }
  assert.equal(contactNavigation.url, '/contact');
});

test('four sectors with stable ids, bilingual text and at least one service each', () => {
  assert.deepEqual(sectorCatalog.map(sector => sector.id), [...SECTOR_IDS]);
  assert.deepEqual(sectorCatalog.map(sector => sector.order), [1, 2, 3, 4]);
  for (const sector of sectorCatalog) {
    bilingual(sector.name, sector.id);
    bilingual(sector.summary, sector.id);
    assert.ok(sector.examples.ar.length > 0 && sector.examples.ar.length === sector.examples.en.length, sector.id + ' examples match in both languages');
    assert.ok(servicesForSector(sector.id).length > 0, sector.id + ' has services');
    assert.equal(sectorHref(sector.id), '/industries/' + sector.id);
    assert.equal(sectorById(sector.id), sector);
  }
  for (const service of serviceCatalog) for (const sector of service.sectors) assert.ok(SECTOR_IDS.includes(sector), service.id + ' uses unknown sector ' + sector);
  // صياغة لا تدّعي امتثالًا أو اعتمادًا (الخطة: لا تدّع امتثالًا طبيًا أو ماليًا دون إثبات).
  const text = JSON.stringify(sectorCatalog);
  assert.doesNotMatch(text, /امتثال|معتمد|compliant|certified|HIPAA/i);
});

test('services menu lists the eight services once, grouped by track, from the registry', () => {
  const menu = navigationMenus.services;
  assert.deepEqual(menu.groups.map(group => group.id), ['build', 'design', 'operate']);
  const links = menu.groups.flatMap(group => group.links);
  assert.deepEqual(links.map(link => link.href).sort(), serviceCatalog.map(service => '/services/' + service.slug).sort());
  for (const group of menu.groups) {
    bilingual(group.title, group.id);
    for (const link of group.links) {
      const service = serviceCatalog.find(item => link.href === '/services/' + item.slug);
      assert.equal(service.track, group.id);
      assert.deepEqual(link.title, service.shortName);
      assert.deepEqual(link.description, service.tagline);
    }
  }
  assert.equal(menu.all.href, '/services');
});

test('industries menu links the four sectors; work menu only lists services with public work', () => {
  const sectors = navigationMenus.industries.groups.flatMap(group => group.links);
  assert.deepEqual(sectors.map(link => link.href), sectorCatalog.map(sector => '/industries/' + sector.id));
  assert.equal(navigationMenus.industries.all.href, '/industries');

  const withWork = serviceCatalog.filter(service => !['social-media', 'store-operations'].includes(service.id) && (service.id === 'design' || projectsForService(service.id).length || sampleProjects.some(project => project.category === service.id && project.published && !project.archived)));
  assert.ok(withWork.length > 0);
  assert.ok(withWork.some(service => service.id === 'design'));
  assert.deepEqual(servicesWithPublicWork().map(service => service.id), withWork.map(service => service.id));
  const work = navigationMenus.work.groups.flatMap(group => group.links);
  assert.deepEqual(work.map(link => link.href), withWork.map(service => '/work?category=' + service.id));
  assert.equal(navigationMenus.work.all.href, '/work');
  for (const menu of Object.values(navigationMenus)) {
    bilingual(menu.heading, 'menu heading');
    bilingual(menu.all.label, 'menu link');
  }
});
