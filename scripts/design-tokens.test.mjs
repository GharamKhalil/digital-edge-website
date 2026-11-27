// المرحلة 03: الرموز التصميمية تحقق تباين WCAG 2.2 AA في الوضعين، والألوان الأساسية من الشعار، والسلالم ضمن حدود الخطة.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadTs} from './load-ts.mjs';

const {brand}=loadTs(new URL('../config/brand.ts',import.meta.url));
const {contrastRatio,luminance,AA_TEXT,AA_LARGE_OR_UI}=loadTs(new URL('../config/contrast.ts',import.meta.url));
const surfaces=['background','panel','surface'];

test('contrast formula matches the WCAG reference values',()=>{
  assert.equal(contrastRatio('#000000','#FFFFFF').toFixed(2),'21.00');
  assert.equal(contrastRatio('#777777','#FFFFFF').toFixed(2),'4.48');
  assert.equal(luminance('#FFFFFF'),1);
});

for(const [mode,colors] of Object.entries(brand.themes)){
  test(`${mode} mode: every text token reaches 4.5:1 on every surface`,()=>{
    for(const fg of ['text','muted','error','success','accent-text'])for(const bg of surfaces)
      assert.ok(contrastRatio(colors[fg],colors[bg])>=AA_TEXT,`${mode} ${fg} on ${bg}: ${contrastRatio(colors[fg],colors[bg]).toFixed(2)}`);
  });
  test(`${mode} mode: focus ring and form borders reach 3:1 on every surface`,()=>{
    for(const fg of ['focus','border-strong'])for(const bg of surfaces)
      assert.ok(contrastRatio(colors[fg],colors[bg])>=AA_LARGE_OR_UI,`${mode} ${fg} on ${bg}: ${contrastRatio(colors[fg],colors[bg]).toFixed(2)}`);
  });
  test(`${mode} mode: text on orange uses on-accent, which reaches 4.5:1`,()=>{
    assert.ok(contrastRatio(colors['on-accent'],brand.colors.accent)>=AA_TEXT);
  });
  test(`${mode} mode: tinted badges keep 4.5:1 (10% tone mixed into the panel)`,()=>{
    const mix=(tone,base,amount)=>'#'+[0,2,4].map(i=>Math.round(parseInt(tone.slice(1+i,3+i),16)*amount+parseInt(base.slice(1+i,3+i),16)*(1-amount)).toString(16).padStart(2,'0')).join('');
    for(const [text,tone] of [['accent-text',brand.colors.accent],['success',colors.success],['error',colors.error]])
      assert.ok(contrastRatio(colors[text],mix(tone,colors.panel,.1))>=AA_TEXT,`${mode} ${text} badge`);
  });
}

test('white text on orange stays forbidden (it fails 4.5:1); buttons use navy',()=>{
  assert.ok(contrastRatio('#FFFFFF',brand.colors.accent)<AA_TEXT);
  const css=fs.readFileSync(new URL('../shared/components/design-system.css',import.meta.url),'utf8');
  assert.match(css,/\.ds-btn--primary \{[^}]*color: var\(--on-accent\)/);
  assert.match(fs.readFileSync(new URL('../shared/styles/Base.css',import.meta.url),'utf8'),/:focus-visible\{outline:3px solid var\(--focus\)/);
});

test('brand navy and orange are the colours measured from the official logo',()=>{
  assert.equal(brand.colors.navy,'#011E2F');
  assert.equal(brand.colors.accent,'#F96201');
});

// Evaluates clamp(min, a + b·vw, max) with rem = 16px.
function clampAt(expression,width){
  const px=v=>v.trim().endsWith('rem')?parseFloat(v)*16:parseFloat(v);
  const [min,middle,max]=expression.replace(/^clamp\(|\)$/g,'').split(/,(?![^(]*\))/);
  const [base,vw]=middle.split('+');
  return Math.min(px(max),Math.max(px(min),px(base)+parseFloat(vw)*width/100));
}

test('type scale stays inside the plan: H1 32–40 / 56–72, H2 26–32 / 36–44, body 16–18',()=>{
  const {h1,h2,body}=brand.text;
  for(const w of [360,390])assert.ok(clampAt(h1,w)>=32&&clampAt(h1,w)<=40,`h1 @${w}: ${clampAt(h1,w)}`);
  for(const w of [1440,1920])assert.ok(clampAt(h1,w)>=56&&clampAt(h1,w)<=72,`h1 @${w}: ${clampAt(h1,w)}`);
  for(const w of [360,390])assert.ok(clampAt(h2,w)>=26&&clampAt(h2,w)<=32,`h2 @${w}: ${clampAt(h2,w)}`);
  for(const w of [1440,1920])assert.ok(clampAt(h2,w)>=36&&clampAt(h2,w)<=44,`h2 @${w}: ${clampAt(h2,w)}`);
  for(const w of [360,390,1440])assert.ok(clampAt(body,w)>=16&&clampAt(body,w)<=18,`body @${w}: ${clampAt(body,w)}`);
  assert.equal(clampAt(body,1920),18);
});

test('spacing scale and touch target follow the plan',()=>{
  assert.deepEqual(Object.values(brand.space),['4px','8px','12px','16px','24px','32px','48px','64px','96px']);
  assert.equal(brand.touchTarget,'44px');
});

test('Arabic is never letter-spaced, and fonts are no longer loaded from Google at runtime',()=>{
  const css=fs.readFileSync(new URL('../shared/components/design-system.css',import.meta.url),'utf8');
  assert.match(css,/:root\[lang="ar"\] :where\(body, body \*\) \{ letter-spacing: normal !important; \}/);
  const layout=fs.readFileSync(new URL('../app/layout.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(layout,/fonts\.googleapis|fonts\.gstatic/);
  assert.match(layout,/from 'next\/font\/google'/);
});
