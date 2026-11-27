// اختبار مسار الحفظ بمخزن معزول في الذاكرة؛ لا يلمس قاعدة بيانات المستخدم.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {z} from 'zod';
import * as validation from '../lib/inquiry-validation.ts';
import * as body from '../lib/request-body.ts';

function route({insert=async()=>{},recent=[],authorized=false,bucket}={}){
 const exports={};
 const database={select:()=>({from:()=>({where:async()=>recent})}),insert:()=>({values:insert})};
 const imports={
  'cloudflare:workers':{env:{BUCKET:bucket}},
  '../../../db':{getDb:()=>database},
  '../../../db/schema':{inquiries:{}},
  'drizzle-orm':Object.fromEntries(['eq','and','gte','or'].map(key=>[key,()=>null])),
  '../../../lib/server':{isAdmin:async()=>authorized,json:(body,status=200)=>Response.json(body,{status}),sameOrigin:req=>!req.headers.get('origin')||req.headers.get('origin')===new URL(req.url).origin},
  zod:{z},'../../../lib/inquiry-validation':validation,
  '../../../lib/request-body':body,
 };
 const js=ts.transpileModule(fs.readFileSync(new URL('../app/api/inquiries/route.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const context={exports,require:name=>{assert.ok(name in imports,name);return imports[name]},crypto,Response,File,TextEncoder,console:{error:()=>{}}};
 vm.runInNewContext(js,context,{filename:'inquiries-route.cjs'});
 return exports;
}
function request(attachment){
 const form=new FormData();
 form.set('data',JSON.stringify({name:'QA Test',email:'qa@example.test',service:'websites',details:'Synthetic in-memory request only.',consent:true,website:''}));
 if(attachment)form.set('attachment',attachment);
 return new Request('http://localhost/api/inquiries',{method:'POST',body:form});
}

test('oversized inquiry body is rejected without trusting its length header',async()=>{
 const handler=route();
 const req=new Request('http://localhost/api/inquiries',{method:'POST',headers:{'content-length':'1'},body:'x'.repeat(2200001)});
 assert.equal((await handler.POST(req)).status,413);
});

test('POST waits for database insert before returning a persisted receipt',async()=>{
 let release,inserted;
 let start;
 const started=new Promise(resolve=>{start=resolve});
 const stored=new Promise(resolve=>{release=resolve});
 const handler=route({insert:async row=>{inserted=row;start();await stored}});
 let returned=false;
 const response=handler.POST(request()).then(value=>{returned=true;return value});
 await started;
 assert.equal(returned,false);
 release();
 const result=await response;
 assert.equal(result.status,201);
 assert.deepEqual(await result.json(),{ok:true,id:inserted.id});
 assert.equal(inserted.email,'qa@example.test');
});

test('failed persistence returns an error and cleans up only its own attachment',async()=>{
 const uploaded=[],removed=[];
 const handler=route({insert:async()=>{throw Error('database offline')},bucket:{put:async key=>uploaded.push(key),delete:async key=>removed.push(key)}});
 const result=await handler.POST(request(new File(['%PDF-1.7\nQA'],'qa.pdf',{type:'application/pdf'})));
 assert.equal(result.status,503);
 const body=await result.json();
 assert.equal(body.code,'save_failed');
 assert.equal(body.ok,undefined);
 assert.equal(uploaded.length,1);
 assert.deepEqual(removed,uploaded);
});

test('rate-limited inquiry never reaches insert',async()=>{
 let writes=0;
 const handler=route({recent:Array.from({length:8},()=>({id:'old'})),insert:async()=>writes++});
 const result=await handler.POST(request());
 assert.equal(result.status,429);
 assert.equal((await result.json()).code,'rate_limit');
 assert.equal(writes,0);
});

test('unauthorized reads and updates remain forbidden',async()=>{
 const handler=route();
 assert.equal((await handler.GET()).status,403);
 assert.equal((await handler.PATCH(new Request('http://localhost/api/inquiries',{method:'PATCH'}))).status,403);
});
