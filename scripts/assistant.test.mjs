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
import {languageInitScript} from '../shared/site/language.ts';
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
test('autoplay pauses for every blocking state and slide indices wrap',()=>{
 const slider=load('features/home/slider/content.ts',{'../../../content/services':{services}});
 assert.equal(slider.heroSlides.length,6);assert.equal(new Set(slider.heroSlides.map(s=>s.asset)).size,6);
 assert.equal(slider.HERO_INTERVAL_MS,10000);assert.equal(slider.slideIndex(0,-1,6),5);assert.equal(slider.slideIndex(5,1,6),0);
 const state={paused:false,hovered:false,focused:false,hidden:false,reduced:false};assert.equal(slider.canAutoplay(state),true);
 for(const key in state)assert.equal(slider.canAutoplay({...state,[key]:true}),false);
});
test('language bootstrap respects explicit URLs, saved choice, hash and denied storage',()=>{
 for(const [search,saved,expected,redirect] of [['','en','en',true],['?lang=ar','en','ar',false],['?lang=en','ar','en',false],['',null,'ar',false],['','denied','ar',false]]){
  const element={dataset:{}};let destination;vm.runInNewContext(languageInitScript,{URL,location:{href:'https://example.test/work'+search+'#projects',replace:value=>destination=value},document:{documentElement:element},localStorage:{getItem:()=>{if(saved==='denied')throw Error();return saved},setItem:()=>{}}});
  assert.equal(element.lang,expected);assert.equal(element.dir,expected==='ar'?'rtl':'ltr');assert.equal(Boolean(destination),redirect);if(redirect)assert.equal(destination,'https://example.test/work?lang=en#projects');
 }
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
