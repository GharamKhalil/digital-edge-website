import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import postcss from 'postcss';
const css=postcss.parse(fs.readFileSync('features/home/middle/HomeMiddle.css','utf8'));
// البصمة تثبت الحالة المراجعة الحالية؛ اختبارات التفاعل تكمل مقارنة الملفات الثابتة.
test('hero, footer, robot, header and their styles match the reviewed baseline',()=>{
 const baseline=JSON.parse(fs.readFileSync('scripts/fixtures/preserved-shell.json','utf8').replace(/^\uFEFF/,''));assert.ok(Object.keys(baseline).length>=14);
 for(const [file,hash] of Object.entries(baseline))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase(),hash,file+' changed');
 const home=fs.readFileSync('features/home/Home.tsx','utf8');assert.ok(home.indexOf('<Hero />')<home.indexOf('<HomeMiddle>'));assert.ok(!home.slice(home.indexOf('<HomeMiddle>'),home.indexOf('</HomeMiddle>')).includes('<Hero'));
});
test('every new CSS rule is isolated to the middle wrapper or a uniquely named keyframe',()=>{
 css.walkRules(rule=>{
  if(rule.parent.type==='atrule'&&rule.parent.name==='keyframes'){assert.ok(rule.parent.params.startsWith('middle-'));return}
  for(const selector of rule.selectors)assert.match(selector,/^(?:\[data-theme=dark\] )?\.home-middle(?:\b|\s)/,selector);
 });
});
function luminance(hex){return hex.slice(1).match(/../g).map(part=>parseInt(part,16)/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0)}
function contrast(a,b){const values=[luminance(a),luminance(b)].sort((a,b)=>b-a);return(values[0]+.05)/(values[1]+.05)}
test('gray and dark middle surface tokens have readable text and short motion durations',()=>{
 const modes={};css.walkRules(rule=>{if(['.home-middle','[data-theme=dark] .home-middle'].includes(rule.selector)){const tokens={};rule.walkDecls(decl=>tokens[decl.prop]=decl.value);modes[rule.selector]=tokens}});
 for(const tokens of Object.values(modes))for(const background of ['--middle-bg','--middle-card','--middle-soft'])for(const foreground of ['--middle-text','--middle-muted'])assert.ok(contrast(tokens[foreground],tokens[background])>=4.5,foreground+' on '+background);
 assert.equal(modes['.home-middle']['--middle-bg'],'#E7E9EC');for(const token of ['--middle-fast','--middle-motion','--middle-long']){const value=parseInt(modes['.home-middle'][token]);assert.ok(value>=180&&value<=350)}
});
