import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {mainNavigation} from '../content/navigation.ts';
import {loadTs} from './load-ts.mjs';
const {serviceGroups}=loadTs(new URL('../content/service-groups.ts',import.meta.url));
import {faqs,faqCategories} from '../content/faqs.ts';
import {workflow} from '../content/workflow.ts';
import {resolveTheme,themeInitScript} from '../shared/site/theme.ts';
import {brand,brandVars,brandThemeCss} from '../config/brand.ts';

test('six navigation entries point to actual independent pages in the requested order',()=>{
 assert.deepEqual(mainNavigation.map(item=>item.url),['/','/about','/services','/industries','/work','/faq']);
 // A page may sit inside a route group folder such as app/work/(gallery)/page.tsx; the URL stays /work.
 const pageExists=url=>{const dir='app'+(url==='/'?'':url);return fs.existsSync(dir+'/page.tsx')||fs.readdirSync(dir).some(entry=>/^(.+)$/.test(entry)&&fs.existsSync(dir+'/'+entry+'/page.tsx'))};
 for(const item of mainNavigation)assert.ok(pageExists(item.url),item.url);
 assert.deepEqual(serviceGroups.map(group=>group.id),['build','design','operate']);
 assert.equal(workflow.length,4);
});

test('FAQ highlights have shared answers and all categories are populated',()=>{
 assert.deepEqual(faqs.slice(0,4).map(item=>item.id),['start','cost','existing','maintenance']);
 assert.equal(new Set(faqs.map(item=>item.id)).size,faqs.length);
 for(const category of faqCategories)assert.ok(faqs.some(item=>item.category===category.id));
 for(const item of faqs)for(const key of ['q','qEn','a','aEn'])assert.ok(item[key].trim());
});

test('saved theme takes precedence and an unknown preference follows the device',()=>{
 assert.equal(resolveTheme('light',true),'light');assert.equal(resolveTheme('dark',false),'dark');
 assert.equal(resolveTheme(null,true),'dark');assert.equal(resolveTheme('unknown',false),'light');
});

test('pre-paint theme initialization works before hydration, including denied storage',()=>{
 for(const [saved,system,expected] of [['light',true,'light'],['dark',false,'dark'],[null,true,'dark'],[null,false,'light'],['throws',true,'dark']]){
  const element={dataset:{},style:{}};
  vm.runInNewContext(themeInitScript,{localStorage:{getItem:()=>{if(saved==='throws')throw Error('denied');return saved}},window:{matchMedia:()=>({matches:system})},document:{documentElement:element}});
  assert.equal(element.dataset.theme,expected);assert.equal(element.style.colorScheme,expected);
 }
 assert.ok(brandThemeCss().includes(':root[data-theme="dark"]'));
 assert.ok(brandVars()['--panel'].includes('--theme-panel'));
 assert.equal(brandVars()['--white'],'#FFFFFF');
});

function luminance(hex){
 const rgb=hex.slice(1).match(/../g).map(value=>parseInt(value,16)/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
 return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
function contrast(a,b){const values=[luminance(a),luminance(b)].sort((x,y)=>y-x);return(values[0]+.05)/(values[1]+.05)}

test('semantic light and dark text palettes meet AA contrast; button and focus colors stay visible',()=>{
 for(const [mode,surfaces] of Object.entries(brand.homeSurfaces))for(const background of Object.values(surfaces))for(const foreground of [brand.themes[mode].text,brand.themes[mode].muted])assert.ok(contrast(foreground,background)>=4.5,'Home surface contrast: '+mode);
 for(const theme of Object.values(brand.themes)){
  for(const bg of [theme.background,theme.panel,theme.surface]){
   for(const foreground of [theme.text,theme.muted,theme.error,theme.success])assert.ok(contrast(foreground,bg)>=4.5,foreground+' on '+bg);
   assert.ok(contrast(theme.focus,bg)>=3,'focus indicator on '+bg);
  }
 }
 assert.ok(contrast(brand.colors.navy,brand.colors.accent)>=4.5,'action text');
 assert.ok(contrast(brand.colors.white,brand.colors.navy)>=4.5,'image and footer text');
});
