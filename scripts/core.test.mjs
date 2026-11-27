import assert from 'node:assert/strict';
import {test} from 'node:test';
import {filterProjects,projectKind} from '../lib/project-display.ts';
import {inquirySchema,inquiryReceiptSchema} from '../lib/inquiry-validation.ts';
import {loadTs} from './load-ts.mjs';
const {serviceGroups}=loadTs(new URL('../content/service-groups.ts',import.meta.url));

const projects=[
  {id:'one',slug:'one',title:'مشروع متجر',titleEn:'Store',description:'رحلة شراء',descriptionEn:'Product checkout',category:'ecommerce'},
  {id:'two',slug:'two',title:'نظام مخزون',titleEn:'Inventory',description:'مخزون الفروع',descriptionEn:'Branch stock',category:'business-systems'},
];

test('gallery search includes both languages, ignores surrounding whitespace and combines category',()=>{
  assert.deepEqual(filterProjects(projects,'all',' CHECKOUT '),[projects[0]]);
  assert.deepEqual(filterProjects(projects,'all','مخزون'),[projects[1]]);
  assert.deepEqual(filterProjects(projects,'business-systems','checkout'),[]);
  assert.deepEqual(filterProjects(projects,'all',''),projects);
  assert.equal(projects.length,2);
});

test('concepts and team work retain distinct labels',()=>{
  assert.equal(projectKind('demo')[1],'Concept demo');
  assert.equal(projectKind('team')[1],'Team work');
  assert.equal(projectKind('client')[1],'Client project');
});

// المرحلة 02: الخدمات الثماني المعتمدة في الخطة، كل منها في مجموعة واحدة (نبني/نصمم/نشغّل).
test('all eight services belong to exactly one group',()=>{
  const slugs=serviceGroups.flatMap(group=>group.services);
  assert.equal(slugs.length,8);
  assert.equal(new Set(slugs).size,8);
  assert.deepEqual([...slugs].sort(),['automation-ai','business-systems','design','ecommerce','mobile-apps','social-media','store-operations','websites'].sort());
});

const valid={name:' QA user ',email:' qa@example.test ',service:'websites',details:'Synthetic inquiry for validation only.',consent:true,website:''};
test('inquiry validation matches server limits and normalizes contact fields',()=>{
  const parsed=inquirySchema.parse(valid);
  assert.equal(parsed.name,'QA user');
  assert.equal(parsed.email,'qa@example.test');
  for(const patch of [{name:'ا'},{email:'bad'},{details:'short'},{details:'x'.repeat(8001)},{consent:false},{website:'spam'},{service:''}]){
    assert.equal(inquirySchema.safeParse({...valid,...patch}).success,false,JSON.stringify(patch).slice(0,70));
  }
});

test('success requires an explicit persisted receipt and valid ID',()=>{
  for(const body of [{},{ok:true},{id:'fake',ok:true},{id:'019a67a0-0000-4000-8000-000000000001',ok:false}]){
    assert.equal(inquiryReceiptSchema.safeParse(body).success,false);
  }
  assert.equal(inquiryReceiptSchema.safeParse({id:'019a67a0-0000-4000-8000-000000000001',ok:true}).success,true);
});
