import assert from 'node:assert/strict';
import vm from 'node:vm';
const origin=process.argv[2]||'http://127.0.0.1:5174';
if(!['127.0.0.1','localhost'].includes(new URL(origin).hostname))throw Error('Local QA only');
const routes=['/','/about','/services','/work','/faq','/contact'];
for(const lang of ['ar','en']){
 for(const route of routes){
  const response=await fetch(origin+route+'?lang='+lang);
  assert.equal(response.status,200,route);
  const html=await response.text();
  const nav=html.match(/<nav class="me-desktop-nav"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav,route+' nav');
  // الروابط الرئيسية فقط (روابط القوائم المنسدلة داخل nav نفسه مخفية حتى تُفتح).
  const links=[...nav.matchAll(/<a\b[^>]*\bclass="me-nav-link[^>]*>/g)].map(match=>match[0].match(/href="([^"]+)"/)[1]);
  assert.deepEqual(links,['/','/about','/services','/industries','/work','/faq'].map(path=>path+(lang==='en'?'?lang=en':'')),route+' six links');
  assert.ok(html.includes('class="site '+lang+'"'),route+' locale');
  assert.ok(html.includes('class="theme-toggle"'),route+' theme control');
  assert.ok(html.includes('data-theme="dark"'),route+' dark palette');
  const script=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].find(match=>match[1].includes('manufacturing-edge-theme'))?.[1];
  assert.ok(script,'pre-paint theme script');
  for(const [saved,system,expected] of [['dark',false,'dark'],['light',true,'light'],[null,true,'dark']]){
   const element={dataset:{},style:{}};
   vm.runInNewContext(script,{localStorage:{getItem:()=>saved},window:{matchMedia:()=>({matches:system})},document:{documentElement:element}});
   assert.equal(element.dataset.theme,expected,'emitted bootstrap');
  }
  if(route==='/'){
   const classes=[...html.matchAll(/<section[^>]*class="([^"]+)"/g)].map(match=>match[1]);
   const sections=['home-hero','home-intro','home-services','home-industries','home-finder','home-featured','home-why','home-process','home-technologies','home-faq','home-contact'];
   assert.deepEqual(classes.map(value=>sections.find(section=>value.split(' ').includes(section))).filter(Boolean),sections);
   assert.equal((html.match(/class="service-row"/g)||[]).length,8);
   assert.equal((html.match(/class="featured-card(?: is-featured)?"/g)||[]).length,3);
   assert.equal((html.match(/class="middle-faq-item/g)||[]).length,5);
   assert.ok(!html.includes('three-stage'),'no complex 3D on homepage');
  }
  if(route==='/faq')assert.equal((html.match(/<details>/g)||[]).length,8);
 }
}
console.log('Verified six pages in both languages, nav order, homepage sequence, FAQ and emitted theme bootstrap (12 page checks).');
