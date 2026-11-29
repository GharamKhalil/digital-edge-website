// HTTP validation only; does not submit a valid inquiry or mutate project data.
import assert from 'node:assert/strict';
import {chatReplySchema} from '../features/assistant/contract.ts';
const origin=process.argv[2]||'http://127.0.0.1:5180';
assert.ok(['127.0.0.1','localhost'].includes(new URL(origin).hostname));
const html=await (await fetch(origin)).text();
for(const text of ['digital-edge-logo-horizontal-web.webp','digital-edge-logo-vertical-web.webp','digital-studio-background.webp','digital-edge-language','header-chat','motion-rotating'])assert.ok(html.includes(text),text);
assert.equal((html.match(/data-rotating-item=""/g)||[]).length,8);
for(const name of ['digital-edge-logo-horizontal','digital-edge-logo-vertical','digital-edge-robot','digital-studio-background']){
 const response=await fetch(origin+'/assets/'+name+'.webp');assert.equal(response.status,200);assert.ok(response.headers.get('content-type').includes('image/'));
}
const send=(body,headers={})=>fetch(origin+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json','cf-connecting-ip':'192.0.2.77',...headers},body:JSON.stringify(body)});
for(const [message,lang,path] of [['أريد موقعًا','ar','/services/websites'],['UI/UX design','en','/services/design'],['تكلفة المشروع','ar','/faq'],['مدة التنفيذ','ar','/faq']]){
 const response=await send({message,lang});assert.equal(response.status,200);const reply=chatReplySchema.parse(await response.json());assert.ok(reply.links.some(link=>link.href===path));
}
assert.equal((await send({message:'x'})).status,400);
assert.equal((await send({message:'services'},{origin:'https://other.test'})).status,403);
let blocked=false;
for(let i=0;i<13;i++){const response=await send({message:'Your services',lang:'en'});if(response.status===429){assert.ok(Number(response.headers.get('Retry-After'))>0);blocked=true;break}assert.equal(response.status,200,await response.text())}
assert.ok(blocked,'live rate limit');
console.log('Built HTTP: identity, 6 slides, 4 assets, bilingual local answers, validation, origin and rate limit passed. Browser interactions remain untested.');
