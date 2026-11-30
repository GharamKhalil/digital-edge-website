import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import ts from 'typescript';
import {loadTs} from './load-ts.mjs';
const {services}=loadTs(new URL('../content/services.ts',import.meta.url));
import {faqs} from '../content/faqs.ts';
import {portfolioProjects} from '../content/portfolio/projects.ts';
const {portfolioServices}=loadTs(new URL('../content/portfolio/services.ts',import.meta.url));
import {createChatLimiter,CHAT_LIMIT,CHAT_WINDOW_MS} from '../features/assistant/rate-limit.ts';
import * as contract from '../features/assistant/contract.ts';
import {resolveLanguage,languageHref,legacyLanguageMigrationScript} from '../shared/site/language.ts';
import * as body from '../lib/request-body.ts';
function load(path,imports){const exports={};const js=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;vm.runInNewContext(js,{exports,require:name=>{assert.ok(name in imports,name);return imports[name]},crypto,Response,TextEncoder,URL});return exports}
const knowledge=load('features/assistant/knowledge.ts',{'../../content/services':{services},'../../content/faqs':{faqs},'../../content/portfolio/projects':{portfolioProjects},'../../content/portfolio/services':{portfolioServices}});
test('local replies use actual service content and FAQ without invented quotes',()=>{
 for(const [question,slug] of [['أريد موقعًا','websites'],['UI/UX','design'],['AI','automation-ai'],['أريد تطبيقًا','mobile-apps'],['تشغيل متجر','store-operations']]){
  const reply=knowledge.answerQuestion(question,'ar');assert.ok(contract.chatReplySchema.safeParse(reply).success);assert.equal(reply.answer,services.find(s=>s.slug===slug).description);
 }
 for(const question of ['تكلفة المشروع','مدة التنفيذ'])assert.equal(knowledge.answerQuestion(question,'ar').answer,faqs.find(f=>f.id==='cost').a);
 assert.ok(knowledge.answerQuestion('unrelated question','en').answer.includes('local information assistant'));
});
test('portfolio projects and sectors route to their service and live demo',()=>{
 const abaad=knowledge.answerQuestion('أريد موقعًا عقاريًا لفلل','ar');assert.ok(abaad.links.some(l=>l.href==='/demos/abaad-real-estate'));
 const named=knowledge.answerQuestion('Tell me about Smile Clinic','en');assert.ok(named.links.some(l=>l.href==='/work/concepts/smile-clinic'));
 const planned=knowledge.answerQuestion('ما هو مشروع مذاق؟','ar');assert.ok(!planned.links.some(l=>l.href.startsWith('/demos/')));
});
test('language precedence and localized links preserve query and hash',()=>{
 for(const [requested,saved,expected] of [[null,'en','en'],['ar','en','ar'],['en','ar','en'],[null,null,'ar'],['invalid','ar','ar']]) assert.equal(resolveLanguage(requested,saved),expected);
 assert.equal(languageHref('/work?sort=latest#projects','en'),'/work?sort=latest&lang=en#projects');
 assert.equal(languageHref('/work?lang=en&sort=latest#projects','ar'),'/work?sort=latest#projects');
});
test('legacy preference migrates only without an explicit language or valid cookie',()=>{
 for(const [search,cookie,saved,redirect] of [['','','en',true],['?lang=ar','','en',false],['','digital-edge-language=ar','en',false],['','','ar',false]]) {
  let destination;
  vm.runInNewContext(legacyLanguageMigrationScript,{URL,location:{href:'https://example.test/work'+search+'#projects',replace:value=>destination=value},document:{cookie,createElement:()=>({}),head:{appendChild:()=>{}}},localStorage:{getItem:()=>saved}});
  assert.equal(destination,redirect?'https://example.test/work?lang=en#projects':undefined);
 }
 let removed = false;
 vm.runInNewContext(legacyLanguageMigrationScript,{URL,location:{href:'https://example.test/',replace:()=>{throw Error('blocked')}},document:{cookie:'',createElement:()=>({remove:()=>{removed=true}}),head:{appendChild:()=>{}}},localStorage:{getItem:()=>'en'}});
 assert.equal(removed,true);
});
test('chat limiter isolates keys, blocks bursts and resets expired windows',()=>{
 const limit=createChatLimiter();for(let i=0;i<CHAT_LIMIT;i++)assert.equal(limit('one',0).allowed,true);
 assert.equal(limit('one',1).allowed,false);assert.equal(limit('two',1).allowed,true);assert.equal(limit('one',CHAT_WINDOW_MS).allowed,true);
});
test('chat route validates origin, UTF8 size, schema and usage limits',async()=>{
 const handler=load('app/api/chat/route.ts',{'../../../features/assistant/contract':contract,'../../../features/assistant/knowledge':knowledge,'../../../features/assistant/rate-limit':{createChatLimiter},'../../../lib/request-body':body,'../../../lib/server':{sameOrigin:req=>!req.headers.get('origin')||req.headers.get('origin')===new URL(req.url).origin,json:(data,status=200)=>Response.json(data,{status})}});
 const request=(body,headers={})=>new Request('http://localhost/api/chat',{method:'POST',headers,body:typeof body==='string'?body:JSON.stringify(body)});
 assert.equal((await handler.POST(request({message:'services'},{origin:'https://other.test'}))).status,403);
 for(const body of ['{bad',{message:'x'},{message:'x'.repeat(601)},{message:'services',lang:'fr'},{message:'services',extra:true}])assert.equal((await handler.POST(request(body))).status,400);
 assert.equal((await handler.POST(request('ع'.repeat(3000)))).status,413);
 for(let i=0;i<CHAT_LIMIT;i++){const response=await handler.POST(request({message:'services',lang:'en'}));assert.equal(response.status,200);assert.ok(contract.chatReplySchema.safeParse(await response.json()).success)}
 const denied=await handler.POST(request({message:'services'}));assert.equal(denied.status,429);assert.ok(Number(denied.headers.get('Retry-After'))>0);
});
