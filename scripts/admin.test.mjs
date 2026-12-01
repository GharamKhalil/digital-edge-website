// المرحلة 11: لوحة الإدارة — شروط النشر، الروابط السابقة، الوسائط، الهوية وترويسات الأمان، وحذف الطلبات. دون D1 حقيقية.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import {z} from 'zod';
import * as body from '../lib/request-body.ts';
import {loadTs} from './load-ts.mjs';
import {messagesModule} from './test-i18n.mjs';
import * as language from '../shared/site/language.ts';

const load = (file, options) => loadTs(new URL('../' + file, import.meta.url), options);
const schema = load('lib/project-schema.ts', {stubs: {zod: {z}}});
const upload = load('lib/upload.ts');
const security = load('lib/security.ts');
const catalog = load('content/catalog/services.ts');

function route(file, imports, extra = {}) {
  const exports = {};
  const source = fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8').replaceAll('import.meta.env.DEV', 'false');
  const js = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(js, {exports, require: name => { assert.ok(name in imports, file + ' imports ' + name); return imports[name]; }, crypto, Response, Request, URL, File, Uint8Array, console, ...extra});
  return exports;
}
const json = (value, status = 200) => Response.json(value, {status});

function projectsRoute(initial = []) {
  const records = new Map(initial.map(item => [item.id, item]));
  const handler = route('app/api/projects/route.ts', {
    '../../../db': {getDb: () => ({insert: () => ({values: row => ({onConflictDoUpdate: async () => records.set(row.id, JSON.parse(row.data))})})})},
    '../../../db/schema': {projects: {id: 'id'}},
    '../../../lib/server': {audit: () => {}, isAdmin: async () => true, json, listProjects: async () => [...records.values()], sameOrigin: () => true},
    '../../../content/access': {isReservedProjectSlug: () => false}, '../../../lib/project-schema': schema, '../../../lib/request-body': body, zod: {z},
    '../../../shared/site/language': language, '../../../shared/site/messages': messagesModule,
  });
  const save = async value => { const response = await handler.POST(new Request('http://localhost/api/projects', {method: 'POST', body: JSON.stringify(value)})); return {status: response.status, data: await response.json()}; };
  return {save, records};
}
const draft = {slug: 'new-work', title: 'عمل جديد', category: 'websites', kind: 'client', published: false};
const complete = {...draft, titleEn: 'New work', description: 'وصف كامل', descriptionEn: 'A full description', cover: '/assets/web.webp', published: true};

test('a draft needs only a title and a link; publishing needs both languages and a cover', async () => {
  const {save, records} = projectsRoute();
  assert.equal((await save(draft)).status, 200);
  const rejected = await save({...draft, slug: 'other', published: true});
  assert.equal(rejected.status, 422);
  assert.deepEqual(rejected.data.problems.map(problem => problem.field), ['titleEn', 'description', 'descriptionEn', 'cover']);
  assert.equal(records.size, 1);
  assert.equal((await save({...complete, slug: 'other'})).status, 200);
  // المؤرشف لا يظهر للزوار فلا تمنع نواقصه حفظه.
  assert.equal((await save({...draft, slug: 'third', published: true, archived: true})).status, 200);
});

test('the server owns creation date and previous links; forged values are ignored', async () => {
  const {save} = projectsRoute();
  const first = await save({...complete, createdAt: '1999-01-01', previousSlugs: ['stolen'], everPublished: false});
  assert.equal(first.status, 200);
  assert.notEqual(first.data.createdAt, '1999-01-01');
  assert.deepEqual(first.data.previousSlugs, []);
  const renamed = await save({...complete, id: first.data.id, slug: 'renamed-work'});
  assert.equal(renamed.data.createdAt, first.data.createdAt);
  assert.deepEqual(renamed.data.previousSlugs, ['new-work']);
  const clash = await save({...complete, slug: 'new-work'});
  assert.equal(clash.status, 409, 'a redirected link cannot be taken by another project');
  const back = await save({...complete, id: first.data.id, slug: 'new-work'});
  assert.deepEqual(back.data.previousSlugs, ['renamed-work']);
});

test('a link that was never published needs no redirect', () => {
  assert.deepEqual(schema.nextPreviousSlugs({slug: 'a', everPublished: false}, 'b'), []);
  assert.deepEqual(schema.nextPreviousSlugs(undefined, 'b'), []);
});

test('only safe project links are accepted', () => {
  for (const good of ['', '/assets/web.webp', '/media/projects/abc', 'https://example.com/x']) assert.ok(schema.safeProjectUrl(good), good);
  for (const bad of ['http://example.com', 'javascript:alert(1)', '/media/private/x', '/assets/../admin', 'data:text/html,x', '//example.com']) assert.ok(!schema.safeProjectUrl(bad), bad);
});

const png = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aV8AAAAASUVORK5CYII=', 'base64'));

test('images are recognised by content, and the same file gets the same storage key', async () => {
  assert.equal(upload.sniffImage(png), 'image/png');
  assert.equal(upload.sniffImage(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])), 'image/jpeg');
  assert.equal(upload.sniffImage(new TextEncoder().encode('RIFF0000WEBPVP8 data')), 'image/webp');
  for (const bad of [new TextEncoder().encode('<svg onload=alert(1)>'), Uint8Array.from([0x89, 0x50, 0x4e, 0x47]), new TextEncoder().encode('%PDF-1.7')]) assert.equal(upload.sniffImage(bad), null);
  const key = await upload.mediaKey(png);
  assert.match(key, /^projects\/[0-9a-f]{64}$/);
  assert.equal(await upload.mediaKey(png.slice()), key);
});

function mediaRoute({admin, published}) {
  const requested = [];
  const handler = route('app/media/[...key]/route.ts', {
    'cloudflare:workers': {env: {BUCKET: {get: async name => { requested.push(name); return {body: 'x', httpMetadata: {contentType: 'image/png'}}; }}}},
    '../../../lib/server': {isAdmin: async () => admin, isPublicProjectMedia: async () => published},
  });
  const get = name => handler.GET(new Request('http://localhost/media/' + name), {params: Promise.resolve({key: name.split('/')})});
  return {get, requested};
}
const key = 'projects/' + 'a'.repeat(64);

test('draft images stay private; published images are public; attachments are owner only', async () => {
  const hidden = mediaRoute({admin: false, published: false});
  assert.equal((await hidden.get(key)).status, 404);
  assert.deepEqual(hidden.requested, []);
  assert.equal((await mediaRoute({admin: false, published: true}).get(key)).status, 200);
  const owner = await mediaRoute({admin: true, published: false}).get(key);
  assert.equal(owner.status, 200);
  assert.equal(owner.headers.get('cache-control'), 'private, no-store');
  assert.equal((await mediaRoute({admin: false, published: true}).get('private/abc')).status, 403);
  for (const bad of ['projects/%25', 'projects/a_b', 'other/file', 'projects/' + 'a'.repeat(63)]) assert.equal((await mediaRoute({admin: false, published: true}).get(bad)).status, 404, bad);
});

test('identity headers are refused in production unless the owner declares a trusted gateway', async () => {
  assert.equal(security.trustsIdentityHeaders(true, undefined), true);
  assert.equal(security.trustsIdentityHeaders(false, undefined), false);
  assert.equal(security.trustsIdentityHeaders(false, 'false'), false);
  assert.equal(security.trustsIdentityHeaders(false, 'true'), true);
  const forged = new Headers({'oai-authenticated-user-id': 'owner', 'oai-authenticated-user-email': 'owner@example.test'});
  const user = flag => route('app/chatgpt-auth.ts', {'cloudflare:workers': {env: {TRUST_IDENTITY_HEADERS: flag}}, 'next/headers': {headers: async () => forged}, 'next/navigation': {redirect: () => {}}, '../lib/security': security}).getChatGPTUser();
  assert.equal(await user(undefined), null);
  assert.equal((await user('true')).userId, 'owner');
});

test('state changing requests from another site are refused', () => {
  const request = headers => new Request('https://site.example/api/projects', {method: 'POST', headers});
  assert.ok(security.isSameOriginRequest(request({origin: 'https://site.example', 'sec-fetch-site': 'same-origin'})));
  assert.ok(security.isSameOriginRequest(request({})));
  assert.ok(!security.isSameOriginRequest(request({origin: 'https://evil.example'})));
  assert.ok(!security.isSameOriginRequest(request({'sec-fetch-site': 'cross-site'})));
  assert.ok(!security.isSameOriginRequest(request({'sec-fetch-site': 'same-site'})));
});

test('security headers protect every response and stop the admin from being framed', () => {
  const page = security.securityHeaders(new URL('http://localhost/work'));
  assert.equal(page['X-Content-Type-Options'], 'nosniff');
  assert.doesNotMatch(page['Content-Security-Policy'], /frame-ancestors|script-src/);
  assert.equal(page['Strict-Transport-Security'], undefined);
  const admin = security.securityHeaders(new URL('https://site.example/admin/projects'));
  assert.match(admin['Content-Security-Policy'], /frame-ancestors 'self'/);
  assert.ok(admin['Strict-Transport-Security']);
  assert.match(security.securityHeaders(new URL('https://site.example/api/media'), 'https://host.example')['Content-Security-Policy'], /frame-ancestors https:\/\/host\.example/);
});

function inquiryRoute({admin = true, rows = []} = {}) {
  const log = [];
  const handler = route('app/api/inquiries/route.ts', {
    'cloudflare:workers': {env: {BUCKET: {delete: async name => log.push('file:' + name)}}},
    '../../../db': {getDb: () => ({select: () => ({from: () => ({where: async () => rows})}), delete: () => ({where: async () => log.push('row')})})},
    '../../../db/schema': {inquiries: {}}, 'drizzle-orm': Object.fromEntries(['eq', 'and', 'gte', 'or'].map(name => [name, () => null])),
    '../../../lib/server': {audit: () => {}, isAdmin: async () => admin, json, sameOrigin: () => true}, zod: {z},
    '../../../lib/inquiry-validation': load('lib/inquiry-validation.ts', {stubs: {zod: {z}}}), '../../../lib/request-body': body,
    // POST (البريد) مختبر في inquiries.test.mjs؛ هنا الحذف فقط.
    '../../../lib/inquiry-email': {}, '../../../lib/email/env': {}, '../../../lib/email/send': {}, '../../../lib/email/templates': {}, '../../../lib/rate-limit': load('lib/rate-limit.ts'),
  }, {TextEncoder});
  const remove = id => handler.DELETE(new Request('http://localhost/api/inquiries?id=' + id, {method: 'DELETE'}));
  return {remove, log};
}
const inquiryId = '00000000-0000-4000-8000-000000000001';

test('only the owner can delete an inquiry, and its private attachment goes first', async () => {
  const stranger = inquiryRoute({admin: false});
  assert.equal((await stranger.remove(inquiryId)).status, 403);
  assert.deepEqual(stranger.log, []);
  assert.equal((await inquiryRoute().remove('not-an-id')).status, 400);
  assert.equal((await inquiryRoute().remove(inquiryId)).status, 404);
  const owner = inquiryRoute({rows: [{id: inquiryId, attachment: 'private/' + inquiryId}]});
  assert.equal((await owner.remove(inquiryId)).status, 200);
  assert.deepEqual(owner.log, ['file:private/' + inquiryId, 'row']);
});

test('the admin screen offers sign out, archive confirmation and a publish checklist', () => {
  const read = file => fs.readFileSync(file, 'utf8');
  assert.match(read('features/admin/Admin.tsx'), /signout-with-chatgpt/);
  assert.match(read('features/admin/ProjectEditor.tsx'), /window\.confirm/);
  assert.match(read('features/admin/ProjectEditor.tsx'), /publishProblems/);
  assert.ok(catalog.serviceCatalog.length === 8);
});
