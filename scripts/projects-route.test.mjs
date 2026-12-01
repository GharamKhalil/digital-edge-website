// اختبار معزول عن D1: لا يُسمح لرابط الإدارة بإخفاء مشروع المعرض التجريبي.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {z} from 'zod';
import * as body from '../lib/request-body.ts';
import {messagesModule} from './test-i18n.mjs';
import * as language from '../shared/site/language.ts';
import {loadTs} from './load-ts.mjs';
const catalog=loadTs(new URL('../content/catalog/services.ts',import.meta.url));
const schema=loadTs(new URL('../lib/project-schema.ts',import.meta.url),{stubs:{zod:{z}}});

function route() {
  let writes = 0;
  const imports = {
    '../../../db': {getDb: () => ({insert: () => ({values: () => ({onConflictDoUpdate: async () => { writes++; }})})})},
    '../../../db/schema': {projects: {id: 'id'}},
    '../../../lib/project-schema': schema,
    '../../../lib/server': {audit: () => {}, isAdmin: async () => true, json: (body, status = 200) => Response.json(body, {status}), listProjects: async () => [], sameOrigin: () => true, safeUrl: () => true},
    '../../../content/access': {isReservedProjectSlug: slug => slug === 'existing-demo'},
    '../../../content/catalog/services': catalog,
    '../../../lib/request-body': body, '../../../shared/site/language': language, '../../../shared/site/messages': messagesModule,
    zod: {z},
  };
  const exports = {};
  const js = ts.transpileModule(fs.readFileSync(new URL('../app/api/projects/route.ts', import.meta.url), 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(js, {exports, require: name => {assert.ok(name in imports, name); return imports[name];}, crypto, Response});
  return {post: exports.POST, writes: () => writes};
}

function request(slug) {
  return new Request('http://localhost/api/projects', {method: 'POST', body: JSON.stringify({slug, title: 'Project', titleEn: 'Project', description: 'Description', descriptionEn: 'Description', category: 'websites', kind: 'client', cover: '/assets/example.webp', published: true})});
}

test('portfolio slugs cannot be reused by admin projects', async () => {
  const handler = route();
  assert.equal((await handler.post(request('existing-demo'))).status, 409);
  assert.equal(handler.writes(), 0);
  assert.equal((await handler.post(request('new-project'))).status, 200);
  assert.equal(handler.writes(), 1);
});

test('project API rejects an oversized body even with a false length',async()=>{
  const handler=route();
  const oversized=new Request('http://localhost/api/projects',{method:'POST',headers:{'content-length':'1'},body:'x'.repeat(120001)});
  assert.equal((await handler.post(oversized)).status,413);
  assert.equal(handler.writes(),0);
});

test('isolated admin save, edit, publish and archive use the same public read policy',async()=>{
  const records=new Map(); let authorized=true;
  const imports={
    '../../../db':{getDb:()=>({insert:()=>({values:row=>({onConflictDoUpdate:async()=>records.set(row.id,row)})})})},
    '../../../db/schema':{projects:{id:'id'}},
    '../../../lib/project-schema':schema,
    '../../../lib/server':{audit:()=>{},isAdmin:async()=>authorized,json:(value,status=200)=>Response.json(value,{status}),
      listProjects:async(all=false)=>[...records.values()].map(row=>({...JSON.parse(row.data),published:!!row.published,archived:!!row.archived})).filter(p=>all||p.published&&!p.archived),
      sameOrigin:req=>!req.headers.has('origin')||req.headers.get('origin')==='http://localhost',safeUrl:()=>true},
    '../../../content/access':{isReservedProjectSlug:()=>false},'../../../content/catalog/services':catalog,'../../../lib/request-body':body,'../../../shared/site/language':language,'../../../shared/site/messages':messagesModule,zod:{z},
  };
  const exports={};const js=ts.transpileModule(fs.readFileSync(new URL('../app/api/projects/route.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(js,{exports,require:name=>imports[name],crypto,Response,URL});
  const item={id:'test-project',slug:'isolated-project',title:'Initial',titleEn:'Initial',description:'Description',descriptionEn:'Description',category:'websites',kind:'client',cover:'/assets/example.webp',published:false,archived:false};
  const save=value=>exports.POST(new Request('http://localhost/api/projects',{method:'POST',body:JSON.stringify(value)}));
  const list=async()=>await (await exports.GET(new Request('http://localhost/api/projects'))).json();
  assert.equal((await save(item)).status,200);assert.equal((await list()).length,0);
  assert.equal((await save({...item,published:true,title:'Published'})).status,200);assert.equal((await list())[0].title,'Published');
  assert.equal((await save({...item,published:true,title:'Edited',category:'ecommerce'})).status,200);assert.equal((await list())[0].category,'ecommerce');
  assert.equal((await save({...item,published:true,archived:true})).status,200);assert.equal((await list()).length,0);
  authorized=false;assert.equal((await save(item)).status,403);assert.equal((await exports.GET(new Request('http://localhost/api/projects?all=1'))).status,403);
});
