// المرحلة 02: السجل الموحد للخدمات الثماني، تحويل الروابط القديمة، سجل الأعمال المخططة، وقاعدة المعرض الحي.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadTs} from './load-ts.mjs';

const catalog=loadTs(new URL('../content/catalog/services.ts',import.meta.url));
const legacy=loadTs(new URL('../content/catalog/legacy.ts',import.meta.url));
const {roadmapWorks}=loadTs(new URL('../content/portfolio/roadmap.ts',import.meta.url));
const access=loadTs(new URL('../content/access.ts',import.meta.url));
const {serviceCatalog,serviceSupport}=catalog;

test('exactly the eight approved services, in the plan order, with stable unique ids and slugs',()=>{
  assert.deepEqual(serviceCatalog.map(s=>s.id),['websites','mobile-apps','ecommerce','business-systems','design','automation-ai','social-media','store-operations']);
  assert.deepEqual(serviceCatalog.map(s=>s.order),[1,2,3,4,5,6,7,8]);
  assert.deepEqual(serviceCatalog.map(s=>s.name.ar),['تطوير المواقع وتطبيقات الويب','تطوير تطبيقات الجوال','إنشاء وتطوير المتاجر الإلكترونية','تطوير الأنظمة ولوحات التحكم','تصميم UI/UX والهوية البصرية','الأتمتة والذكاء الاصطناعي','التسويق وإدارة التواصل الاجتماعي','تشغيل وإدارة المتاجر الإلكترونية']);
  assert.deepEqual(serviceCatalog.map(s=>s.name.en),['Web Development','Mobile App Development','E-commerce Development','Business Systems & Dashboards','UI/UX & Brand Identity','Automation & AI','Digital Marketing & Social Media','E-commerce Operations']);
  assert.equal(new Set(serviceCatalog.map(s=>s.slug)).size,8);
  for(const s of serviceCatalog)assert.match(s.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
});

test('every service text exists in Arabic and English',()=>{
  const both=(value,where)=>{assert.ok(value.ar.trim(),where+' ar');assert.ok(value.en.trim(),where+' en')};
  for(const s of serviceCatalog){
    for(const key of ['name','shortName','tagline','heading','summary','intro','cta'])both(s[key],`${s.id}.${key}`);
    for(const key of ['problems','audiences','capabilities','highlights','phases'])assert.equal(s[key].ar.length,s[key].en.length,`${s.id}.${key} lists differ`);
    for(const solution of s.solutions){both(solution.name,`${s.id}#${solution.id}`);both(solution.summary,`${s.id}#${solution.id}`)}
    assert.ok(s.capabilities.ar.length>0,`${s.id} has capabilities`);
  }
  both(serviceSupport.summary,'support');
});

test('store creation (3) and daily operations (8) stay separate; only the approved platforms appear',()=>{
  const ops=catalog.serviceById('store-operations'),build=catalog.serviceById('ecommerce');
  assert.notEqual(ops.id,build.id);
  assert.deepEqual(ops.platforms.map(p=>p.name.en),['Noon','Amazon','Trendyol','SHEIN','Salla','Zid']);
  assert.equal(build.platforms,undefined);
  const text=fs.readFileSync(new URL('../content/catalog/services.ts',import.meta.url),'utf8');
  assert.doesNotMatch(text,/aliexpress|ebay|tiktok/i);
  assert.match(catalog.platformDisclaimer.ar,/شراكة/);
});

test('every legacy service URL lands on a live page and an existing anchor, without chains',()=>{
  const redirects=legacy.legacyRedirects();
  const sources=new Set(redirects.map(r=>r.source));
  for(const r of redirects){
    assert.equal(r.permanent,true);
    const [pathname,anchor]=r.destination.split('#');
    assert.ok(!sources.has(pathname),`${r.source} chains into another redirect`);
    assert.notEqual(pathname,r.source,`${r.source} loops`);
    if(pathname==='/services'){assert.equal(anchor,'support');continue}
    const slug=pathname.replace('/services/','');
    const service=catalog.serviceBySlug(slug);
    assert.ok(service,`${r.source} -> ${pathname} is not a current service`);
    if(anchor)assert.ok(service.solutions.some(s=>s.id===anchor),`${r.destination} anchor missing`);
  }
  for(const old of ['accounting','retail','manufacturing','logistics','delivery','maintenance'])assert.ok(sources.has('/services/'+old),old);
  // The eight current services are never redirected away.
  for(const s of serviceCatalog)assert.ok(!sources.has('/services/'+s.slug));
  // The route files for retired services are gone, so only the dynamic template remains.
  assert.deepEqual(fs.readdirSync(new URL('../app/services/',import.meta.url)).sort(),['[slug]','page.tsx']);
});

test('legacy service ids normalize to current services; unknown ids do not',()=>{
  assert.equal(catalog.normalizeServiceId('accounting'),'business-systems');
  assert.equal(catalog.normalizeServiceId('delivery'),'mobile-apps');
  assert.equal(catalog.normalizeServiceId('websites'),'websites');
  assert.equal(catalog.normalizeServiceId('maintenance'),null);
  assert.equal(catalog.normalizeServiceId('unknown'),null);
  assert.equal(catalog.normalizeServiceId(null),null);
});

test('retired concept slugs are reserved and redirect to a current service',()=>{
  for(const [slug,service] of Object.entries(legacy.retiredConceptServices)){
    assert.ok(catalog.isServiceId(service),slug);
    assert.ok(access.isReservedProjectSlug(slug),slug);
    assert.ok(!access.portfolioProjects.some(p=>p.slug===slug),`${slug} still public`);
  }
  for(const p of access.portfolioProjects){assert.equal(p.status,'live',p.slug);assert.ok(catalog.isServiceId(p.service),p.slug)}
});

test('the planned works register holds the 24 approved works: 15 live demos and 9 media showcases',()=>{
  assert.equal(roadmapWorks.length,24);
  for(const s of serviceCatalog)assert.equal(roadmapWorks.filter(w=>w.service===s.id).length,3,s.id);
  const demos=roadmapWorks.filter(w=>w.format==='live-demo'),media=roadmapWorks.filter(w=>w.format==='media');
  assert.equal(demos.length,15);assert.equal(media.length,9);
  assert.deepEqual([...new Set(demos.map(w=>w.service))].sort(),['automation-ai','business-systems','ecommerce','mobile-apps','websites']);
  assert.deepEqual([...new Set(media.map(w=>w.service))].sort(),['design','social-media','store-operations']);
  for(const w of roadmapWorks)assert.equal(w.format,catalog.serviceById(w.service).showcase,w.ar);
  for(const w of roadmapWorks.filter(w=>w.builtProject))assert.ok(access.portfolioProjectBySlug(w.builtProject),w.builtProject);
  assert.ok(roadmapWorks.filter(w=>w.kind==='client').every(w=>w.needsOwnerApproval));
  assert.ok(roadmapWorks.filter(w=>w.service==='store-operations').every(w=>w.kind==='service-showcase'));
});

const managed=(id,category,extra={})=>({id,slug:id,title:id,description:'x',category,kind:'client',cover:'/assets/web.webp',published:true,...extra});

test('live gallery: up to three published items, featured first, no duplicates, no drafts or archived',()=>{
  const list=[managed('b','websites',{order:2}),managed('a','websites',{order:1}),managed('f','websites',{order:9,featured:true}),
    managed('draft','websites',{published:false}),managed('old','websites',{archived:true}),managed('x','ecommerce')];
  const items=access.galleryItemsForService('websites',list);
  assert.deepEqual(items.map(i=>i.key),['managed-f','managed-a','managed-b']);
  assert.ok(items.every(i=>i.source==='managed'));
});

test('live gallery fills from built concepts then interactive samples, and never invents items',()=>{
  const websites=access.galleryItemsForService('websites',[]);
  assert.deepEqual(websites.map(i=>i.source),['concept','concept','concept']);
  const commerce=access.galleryItemsForService('ecommerce',[]);
  assert.deepEqual(commerce.map(i=>[i.source,i.href]),[['sample','/work/samples/commerce-studio']]);
  assert.deepEqual(access.galleryItemsForService('design',[]),[]);
  // A published admin record with an old category still lands under its current service.
  assert.equal(access.galleryItemsForService('business-systems',[managed('legacy','accounting')])[0].key,'managed-legacy');
  // A managed record that reuses a sample slug is shown once.
  const dup=access.galleryItemsForService('ecommerce',[managed('m',  'ecommerce',{slug:'commerce-studio'})]);
  assert.deepEqual(dup.map(i=>i.key),['managed-m']);
});
