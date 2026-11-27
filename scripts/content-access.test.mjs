import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const exports={};
const js=ts.transpileModule(fs.readFileSync(new URL('../content/access.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
vm.runInNewContext(js,{exports,require:()=>({})});
const {resolvePublicProject}=exports;

test('published managed project wins a slug collision; drafts do not',()=>{
  const concept={id:'demo',slug:'shared'};
  const published={id:'managed',slug:'shared',published:true,archived:false};
  assert.equal(resolvePublicProject('shared',[published],[concept]).source,'managed');
  assert.equal(resolvePublicProject('shared',[{...published,published:false}],[concept]).source,'portfolio');
  assert.equal(resolvePublicProject('shared',[{...published,archived:true}],[concept]).source,'portfolio');
  assert.equal(resolvePublicProject('missing',[],[concept]),null);
});

test('published database record wins a sample slug without removing drafts from admin',()=>{
  const sample={id:'sample',slug:'same',published:true};
  const stored={id:'db',slug:'same',published:true};
  assert.equal(exports.mergeManagedProjects([sample],[stored])[0].id,'db');
  assert.equal(exports.mergeManagedProjects([sample],[{...stored,published:false}])[0].id,'sample');
  assert.equal(exports.mergeManagedProjects([sample],[stored],true).length,2);
});

test('related service selection excludes drafts and archives and reflects edits',()=>{
  const project={id:'managed',slug:'site',category:'websites',published:true,archived:false,order:10,title:'Before'};
  const select=items=>Array.from(exports.managedProjectsForService(items,'websites'));
  assert.equal(select([project])[0].title,'Before');
  assert.equal(select([{...project,title:'After'}])[0].title,'After');
  assert.equal(select([{...project,published:false}]).length,0);
  assert.equal(select([{...project,archived:true}]).length,0);
  assert.equal(select([{...project,category:'ecommerce'}]).length,0);
});
