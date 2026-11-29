// فحص HTTP للنسخة المحلية فقط. لا ينشئ طلبات صحيحة ولا يعدّل بيانات المستخدم.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {sampleProjects} from '../content/projects.ts';
import {articles} from '../content/articles.ts';
import {demoMeta} from '../features/demos/demoMeta.ts';
import {loadTs} from './load-ts.mjs';
const {serviceCatalog}=loadTs(new URL('../content/catalog/services.ts',import.meta.url));
const {legacyRedirects}=loadTs(new URL('../content/catalog/legacy.ts',import.meta.url));
const {portfolioProjects}=loadTs(new URL('../content/portfolio/projects.ts',import.meta.url));
const {sectorCatalog}=loadTs(new URL('../content/catalog/sectors.ts',import.meta.url));
const origin=process.argv[2]||'http://127.0.0.1:5173';
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw Error('Local QA only');
const walk=directory=>fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(directory,entry.name)):[path.join(directory,entry.name)]);
// /design-system صفحة داخلية للتطوير فقط (404 في الإنتاج)؛ يغطيها tests/e2e/design-system.spec.ts.
const devOnly=new Set(['/design-system']);
const routes=walk('app').filter(file=>file.endsWith('page.tsx')&&!file.includes('[')).map(file=>'/'+path.relative('app',path.dirname(file)).split(path.sep).filter(segment=>segment&&!/^(.+)$/.test(segment)).join('/')).filter(route=>!devOnly.has(route));
// صفحات الخدمات الثماني والنماذج المبنية مسارات ديناميكية، فتُضاف من السجل الموحد.
routes.push(...serviceCatalog.map(s=>'/services/'+s.slug),...sectorCatalog.map(s=>'/industries/'+s.id),...portfolioProjects.map(p=>'/work/concepts/'+p.slug));
routes.push(...sampleProjects.filter(p=>p.published&&!p.archived).map(p=>'/work/'+p.slug),...articles.map(a=>'/insights/'+a.slug),...Object.keys(demoMeta).map(slug=>'/demos/'+slug));
const assets=new Set();
let verified=0;
const failures=[];
async function get(route,status=200){
  const response=await fetch(origin+route,{signal:AbortSignal.timeout(120000)});
  const html=await response.text();
  assert.equal(response.status,status,route);
  assert.ok(!html.includes('Internal Server Error')&&!html.includes('ReferenceError:'),route+' server exception');
  return html;
}
for(let i=0;i<routes.length;i+=3){
  await Promise.all(routes.slice(i,i+3).map(async route=>{
    try{
      const html=await get(route);
      assert.ok(html.includes('<main'),route+' missing page content');
      // Every page reads ?lang; a page-level Suspense with Vinext's static-cache gate once hid or broke these (TECH-DEBT 22).
      const english=await get(route+(route.includes('?')?'&':'?')+'lang=en');
      assert.ok(english.includes('<main')&&!/<div hidden id="S:\d+">\s*<div[^>]*class="site/.test(english),route+'?lang=en content missing or hidden');
      for(const match of html.matchAll(/(?:src|href)="(\/(?:assets\/[^"?]+|parent-logo\.png|favicon\.svg))"/g))assets.add(match[1]);
      verified++;
    }catch(error){failures.push(error.message)}
  }));
}
// كل فحص بعد المسارات يسجل فشله بدل إيقاف التشغيل كله.
const check=async(name,fn)=>{try{await fn()}catch(error){failures.push(name+': '+error.message)}};
let redirects=0;
for(const r of legacyRedirects())await check('redirect '+r.source,async()=>{
  const response=await fetch(origin+r.source+'?lang=en',{redirect:'manual',signal:AbortSignal.timeout(60000)});
  assert.equal(response.status,308,r.source);
  const [pathname,hash]=r.destination.split('#');
  assert.equal(new URL(response.headers.get('location'),origin).href,origin+pathname+'?lang=en'+(hash?'#'+hash:''),r.source+' location');
  redirects++;
});
await check('not-found and API checks',async()=>{
for(const route of ['/work/qa-missing-project','/demos/qa-missing-demo','/insights/qa-missing-article','/industries/qa-missing-sector'])await get(route,404);
const filtered=await get('/work?category=ecommerce&lang=en&q=checkout');
assert.ok(filtered.includes('Commerce studio'),'English description search');
assert.equal((filtered.match(/class="project-card"/g)||[]).length,1,'category filter');
const empty=await get('/work?lang=en&q=no-project-matches-qa');
assert.ok(empty.includes('No matching projects'),'empty state');
assert.ok(empty.includes('lang=en'),'English links');
for(const asset of assets)await get(asset);
for(const route of ['/api/projects?all=1','/api/inquiries'])await get(route,403);
for(const route of ['/api/projects','/api/admin-enroll','/api/media']){
 const response=await fetch(origin+route,{method:'POST',headers:{origin:'https://invalid.example'},signal:AbortSignal.timeout(60000)});
 assert.equal(response.status,403,route+' authorization');
}
const invalid=new FormData();invalid.set('data',JSON.stringify({name:'Q',email:'invalid',service:'websites',details:'short',consent:false}));
const invalidResponse=await fetch(origin+'/api/inquiries',{method:'POST',body:invalid});
assert.equal(invalidResponse.status,400,'invalid inquiry');
assert.equal((await invalidResponse.json()).code,'invalid','validation error code');
const crossOrigin=await fetch(origin+'/api/inquiries',{method:'POST',headers:{origin:'https://invalid.example'}});
assert.equal(crossOrigin.status,403,'inquiry origin protection');
// المرحلة 12: ترويسات هوية مزورة لا تفتح الإدارة على بناء الإنتاج، وترويسات الأمان حاضرة.
const forged=await fetch(origin+'/api/projects?all=1',{headers:{'oai-authenticated-user-id':'qa-forged','oai-authenticated-user-email':'qa@example.test'},signal:AbortSignal.timeout(60000)});
assert.equal(forged.status,403,'forged identity headers');
const secured=await fetch(origin+'/admin',{signal:AbortSignal.timeout(60000)});
assert.equal(secured.headers.get('x-content-type-options'),'nosniff','nosniff header');
assert.match(secured.headers.get('content-security-policy')||'',/frame-ancestors 'self'/,'admin framing policy');
});
console.log(JSON.stringify({origin,routes:verified,total:routes.length,redirects,assets:assets.size,notFound:4,apiChecks:9,failures},null,2));
if(failures.length)process.exitCode=1;
