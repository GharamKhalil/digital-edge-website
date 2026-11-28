// المرحلة 04: رموز الحركة ضمن حدود الخطة، ولا تقسيم للحروف، ولا إخفاء مسبق في CSS، وتسجيل GSAP في مكان واحد.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {loadTs} from './load-ts.mjs';

const {motionTokens: m}=loadTs(new URL('../animations/motion-tokens.ts',import.meta.url));
const ms=seconds=>Math.round(seconds*1000);
const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const animationFiles=fs.readdirSync(new URL('../animations/',import.meta.url)).filter(file=>/\.(ts|tsx)$/.test(file));

test('durations and staggers stay inside the plan ranges',()=>{
  for(const key of ['instant','interaction'])assert.ok(ms(m.duration[key])>=120&&ms(m.duration[key])<=250,key);
  assert.ok(ms(m.duration.transition)>=300&&ms(m.duration.transition)<=500);
  for(const key of ['reveal','long'])assert.ok(ms(m.duration[key])>=500&&ms(m.duration[key])<=850,key);
  for(const value of Object.values(m.stagger))assert.ok(ms(value)>=50&&ms(value)<=100);
});

test('text is never split into characters (Arabic letters stay connected)',()=>{
  for(const file of animationFiles){
    const source=read('animations/'+file);
    assert.doesNotMatch(source,/type:\s*['"][^'"]*chars/,file);
    assert.doesNotMatch(source,/\.chars\b/,file);
  }
  assert.match(read('animations/Text.tsx'),/split\?: 'lines' \| 'words'/);
});

test('no stylesheet hides content in advance; only GSAP sets start states after hydration',()=>{
  const css=read('animations/motion.css');
  assert.doesNotMatch(css,/opacity:\s*0[;\s}]/);
  assert.doesNotMatch(css,/visibility:\s*hidden/);
  assert.doesNotMatch(read('features/portfolio/Portfolio.css'),/@keyframes pfIn|animation:pfIn/);
});

test('GSAP plugins are registered once, in animations/gsap.ts only',()=>{
  const roots=['animations','features','shared','app','components'];
  const files=roots.flatMap(root=>fs.readdirSync(new URL('../'+root,import.meta.url),{recursive:true}).filter(file=>/\.(ts|tsx)$/.test(file)).map(file=>path.join(root,file)));
  const registering=files.filter(file=>read(file.replaceAll(path.sep,'/')).includes('registerPlugin('));
  assert.deepEqual(registering.map(file=>file.replaceAll(path.sep,'/')),['animations/gsap.ts']);
  const pkg=JSON.parse(read('package.json'));
  assert.match(pkg.dependencies.gsap,/^\d+\.\d+\.\d+$/,'gsap pinned to an exact version');
  assert.match(pkg.dependencies['@gsap/react'],/^\d+\.\d+\.\d+$/);
});
