// Read-only validation of the final built HTML. Does not claim browser interaction.
import assert from 'node:assert/strict';
const origin=process.argv[2]||'http://127.0.0.1:5180';
assert.ok(['localhost','127.0.0.1'].includes(new URL(origin).hostname));
for(const lang of ['ar','en']){
 let response=await fetch(origin+'/?lang='+lang),html=await response.text();assert.equal(response.status,200);
 assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,'One fixed hero heading');
 for(const field of ['goal','audience','stage'])assert.ok(html.includes('finder-'+field));
 assert.equal((html.match(/data-rotating-item=""/g)||[]).length,8,'Eight services in the hero line');
 for(const slug of ['websites','mobile-apps','ecommerce','business-systems','design','automation-ai']){
  response=await fetch(origin+'/project-builder?service='+slug+'&reference=service-finder&lang='+lang);html=await response.text();assert.equal(response.status,200);
  const option=[...html.matchAll(/<option[^>]*>/g)].find(match=>match[0].includes('value="'+slug+'"'))?.[0];assert.ok(option?.includes('selected'),slug+' preselected');
 }
}
console.log('Built HTML: single fixed hero heading, 8 hero service lines, 3 finder questions and 12 bilingual inquiry prefills passed.');
