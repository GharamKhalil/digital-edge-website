// مسار /api/inquiries كاملًا بمخزن في الذاكرة ومزوّد بريد وهمي (fetch مُعترَض): لا قاعدة بيانات حقيقية ولا رسائل حقيقية.
// يثبت: التحقق في الخادم، الحفظ قبل الإرسال، شكل طلب Resend، عدم ادعاء النجاح عند فشل البريد، وإعادة المحاولة دون تكرار.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {z} from 'zod';
import * as body from '../lib/request-body.ts';
import {loadTs} from './load-ts.mjs';
import {messagesModule} from './test-i18n.mjs';

const load = (file, stubs = {}) => loadTs(new URL('../' + file, import.meta.url), {stubs: {zod: {z}, ...stubs}});
const validation = load('lib/inquiry-validation.ts');
const templates = load('lib/email/templates.ts');
const send = load('lib/email/send.ts');
const inquiryEmail = load('lib/inquiry-email.ts', {'../shared/site/messages': messagesModule});
const rateLimit = load('lib/rate-limit.ts');
const CONFIG = {ok: true, config: {provider: 'resend', apiKey: 're_test_key_123456', from: 'Digital Edge <noreply@example.test>', to: ['digitaledge.sa2026@gmail.com']}};

function route({rows = [], recent = [], insert = async () => {}, update = async () => {}, bucket, config = CONFIG, provider} = {}) {
  const exports = {};
  const calls = {inserted: [], updated: [], emails: []};
  const database = {
    select: fields => ({from: () => ({where: async () => fields && 'email' in fields ? rows : recent})}),
    insert: () => ({values: async row => { calls.inserted.push(row); await insert(row); }}),
    update: () => ({set: values => ({where: async () => { calls.updated.push(values); await update(values); }})}),
  };
  const fetchMock = async (url, init) => {
    calls.emails.push({url, init, body: JSON.parse(init.body)});
    return provider ? provider() : Response.json({id: 'email_' + calls.emails.length});
  };
  const imports = {
    'cloudflare:workers': {env: {BUCKET: bucket}},
    '../../../db': {getDb: () => database},
    '../../../db/schema': {inquiries: {id: 'id', email: 'email', createdAt: 'createdAt', ownerKey: 'ownerKey'}},
    'drizzle-orm': Object.fromEntries(['eq', 'and', 'gte', 'or'].map(key => [key, () => null])),
    '../../../lib/server': {audit: () => {}, isAdmin: async () => false, json: (value, status = 200) => Response.json(value, {status}), sameOrigin: req => !req.headers.get('origin') || req.headers.get('origin') === new URL(req.url).origin},
    zod: {z}, '../../../lib/inquiry-validation': validation, '../../../lib/request-body': body,
    '../../../lib/inquiry-email': inquiryEmail, '../../../lib/email/env': {emailConfig: () => config},
    // sendEmail يستخدم fetch العام افتراضيًا؛ نمرر المزوّد الوهمي صراحة.
    '../../../lib/email/send': {...send, sendEmail: (message, cfg) => send.sendEmail(message, cfg, fetchMock)},
    '../../../lib/email/templates': templates, '../../../lib/rate-limit': rateLimit,
  };
  const js = ts.transpileModule(fs.readFileSync(new URL('../app/api/inquiries/route.ts', import.meta.url), 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(js, {exports, require: name => { assert.ok(name in imports, name); return imports[name]; }, crypto, Response, File, TextEncoder, URL, Uint8Array, AbortSignal, btoa, Intl, console: {error: () => {}, info: () => {}}}, {filename: 'inquiries-route.cjs'});
  return {POST: exports.POST, GET: exports.GET, PATCH: exports.PATCH, calls};
}

const ID = '11111111-2222-4333-8444-555555555555';
const project = (overrides = {}) => ({kind: 'project', submissionId: ID, lang: 'ar', elapsedMs: 15000, name: 'سارة <QA>', email: 'sara@example.test', phone: '٠٥٠١٢٣٤٥٦٧', company: 'مصنع الاختبار', service: 'ecommerce', details: 'متجر عطور <script>alert(1)</script> مع دفع إلكتروني', audience: 'customers', stage: 'existing', features: ['online-payments', 'reports'], budget: 'أحتاج تقديرًا', timeline: 'خلال 3 أشهر', consent: true, website: '', ...overrides});
function request(data, attachment, headers = {}) {
  const form = new FormData();
  form.set('data', JSON.stringify(data));
  if (attachment) form.set('attachment', attachment);
  return new Request('http://localhost/api/inquiries', {method: 'POST', body: form, headers});
}

test('oversized inquiry body is rejected without trusting its length header', async () => {
  const handler = route();
  const req = new Request('http://localhost/api/inquiries', {method: 'POST', headers: {'content-length': '1'}, body: 'x'.repeat(2200001)});
  assert.equal((await handler.POST(req)).status, 413);
});

test('a project request is saved, then emailed with every answer, and only then confirmed', async () => {
  const handler = route();
  const result = await handler.POST(request(project()));
  assert.equal(result.status, 201);
  assert.deepEqual(await result.json(), {ok: true, id: ID, delivery: 'sent'});
  assert.equal(handler.calls.inserted.length, 1);
  assert.equal(handler.calls.inserted[0].id, ID);
  assert.equal(handler.calls.inserted[0].phone, '0501234567', 'Arabic digits are normalized');
  assert.match(handler.calls.inserted[0].details, /الميزانية: أحتاج تقديرًا/);
  assert.equal(handler.calls.emails.length, 1);
  const email = handler.calls.emails[0];
  assert.equal(email.url, 'https://api.resend.com/emails');
  assert.equal(email.init.headers.Authorization, 'Bearer re_test_key_123456');
  assert.equal(email.init.headers['Idempotency-Key'], 'inquiry/' + ID);
  assert.deepEqual(email.body.to, ['digitaledge.sa2026@gmail.com']);
  assert.deepEqual(email.body.reply_to, ['sara@example.test']);
  assert.equal(email.body.subject, 'New Project Request - Manufacturing Edge (سارة <QA>)');
  for (const expected of ['مصنع الاختبار', '0501234567', 'إنشاء وتطوير المتاجر الإلكترونية', 'E-commerce Development', 'تطوير مشروع قائم', 'العملاء', 'دفع إلكتروني', 'تقارير', 'أحتاج تقديرًا', 'خلال 3 أشهر', 'Asia/Riyadh', ID])
    assert.ok(email.body.html.includes(expected) || email.body.text.includes(expected), 'email includes ' + expected);
  assert.ok(!email.body.html.includes('<script>'), 'customer HTML is escaped');
  assert.ok(email.body.html.includes('&lt;script&gt;'));
  assert.ok(email.body.text.includes('Budget') && email.body.text.includes('الميزانية'), 'labels are bilingual');
});

test('the response waits for the database before confirming', async () => {
  let release, started;
  const startedPromise = new Promise(resolve => { started = resolve; });
  const stored = new Promise(resolve => { release = resolve; });
  const handler = route({insert: async () => { started(); await stored; }});
  let returned = false;
  const response = handler.POST(request(project())).then(value => { returned = true; return value; });
  await startedPromise;
  assert.equal(returned, false);
  assert.equal(handler.calls.emails.length, 0, 'no email before the row is stored');
  release();
  assert.equal((await response).status, 201);
});

test('no success is shown when email is not configured or the provider fails', async () => {
  const missing = route({config: {ok: false, reason: 'not_configured', detail: 'EMAIL_API_KEY missing'}});
  const a = await missing.POST(request(project()));
  assert.equal(a.status, 503);
  assert.deepEqual(await a.json(), {code: 'email_unavailable', id: ID});
  const down = route({provider: () => Response.json({message: 'internal'}, {status: 500})});
  const b = await down.POST(request(project()));
  assert.equal(b.status, 503);
  assert.equal((await b.json()).code, 'delivery_failed');
  const rejected = route({provider: () => Response.json({name: 'validation_error', message: 'domain not verified'}, {status: 403})});
  const c = await rejected.POST(request(project()));
  assert.equal(c.status, 502);
  assert.equal((await c.json()).ok, undefined);
});

test('a retry with the same submission id updates the stored request and reuses the idempotency key', async () => {
  const handler = route({rows: [{id: ID, email: 'sara@example.test'}]});
  const result = await handler.POST(request(project({details: 'وصف معدّل بعد فشل الإرسال الأول'})));
  assert.equal(result.status, 201);
  assert.equal(handler.calls.inserted.length, 0);
  assert.equal(handler.calls.updated.length, 1);
  assert.equal(handler.calls.emails[0].init.headers['Idempotency-Key'], 'inquiry/' + ID);
  const conflict = route({rows: [{id: ID, email: 'other@example.test'}]});
  assert.equal((await conflict.POST(request(project()))).status, 409);
  assert.equal(conflict.calls.emails.length, 0);
});

test('server-side validation rejects bad phone, unknown fields, unknown services, links spam, bots and fast submissions', async () => {
  const cases = [
    [project({phone: '12'}), 400, 'invalid', 'phone'],
    [project({email: 'not-an-email'}), 400, 'invalid', 'email'],
    [project({details: 'قصير'}), 400, 'invalid', 'details'],
    [project({details: Array.from({length: 6}, (_, i) => 'https://spam' + i + '.example').join(' ')}), 400, 'invalid', 'details'],
    [project({consent: false}), 400, 'invalid', 'consent'],
    [project({extra: 'field'}), 400, 'invalid'],
    [project({website: 'http://bot.example'}), 400, 'invalid'],
    [project({service: 'crypto-trading'}), 400, 'invalid', 'service'],
    [project({features: ['mind-reading']}), 400, 'invalid'],
    [project({elapsedMs: 400}), 400, 'too_fast'],
    [project({kind: 'contact', transcript: [{role: 'user', text: 'hi'}]}), 400, 'invalid'],
  ];
  for (const [data, status, code, field] of cases) {
    const handler = route();
    const result = await handler.POST(request(data));
    const json = await result.json();
    assert.equal(result.status, status, JSON.stringify(data).slice(0, 80));
    assert.equal(json.code, code);
    if (field) assert.ok(json.fields?.[field], 'field error for ' + field);
    assert.equal(handler.calls.inserted.length + handler.calls.emails.length, 0);
  }
  const foreign = route();
  assert.equal((await foreign.POST(request(project(), undefined, {origin: 'https://evil.example'}))).status, 403);
});

test('attachments are checked by content, stored privately and attached to the email', async () => {
  const stored = [];
  const handler = route({bucket: {put: async key => stored.push(key), delete: async () => {}}});
  const pdf = new File(['%PDF-1.7\nQA brief'], 'brief.pdf', {type: 'application/pdf'});
  assert.equal((await handler.POST(request(project(), pdf))).status, 201);
  assert.deepEqual(stored, ['private/' + ID]);
  const attachment = handler.calls.emails[0].body.attachments[0];
  assert.equal(attachment.filename, 'brief.pdf');
  assert.equal(Buffer.from(attachment.content, 'base64').toString(), '%PDF-1.7\nQA brief');
  const fake = route({bucket: {put: async () => {}, delete: async () => {}}});
  const result = await fake.POST(request(project(), new File(['MZ executable'], 'invoice.pdf', {type: 'application/pdf'})));
  assert.equal(result.status, 400);
  assert.equal((await result.json()).code, 'file_type');
});

test('failed persistence returns an error, sends nothing and cleans up only its own attachment', async () => {
  const uploaded = [], removed = [];
  const handler = route({insert: async () => { throw Error('database offline'); }, bucket: {put: async key => uploaded.push(key), delete: async key => removed.push(key)}});
  const result = await handler.POST(request(project(), new File(['%PDF-1.7\nQA'], 'qa.pdf', {type: 'application/pdf'})));
  assert.equal(result.status, 503);
  assert.equal((await result.json()).code, 'save_failed');
  assert.deepEqual(removed, uploaded);
  assert.equal(handler.calls.emails.length, 0);
});

test('rate limits stop repeated automated sending before storage or email', async () => {
  const hourly = route({recent: Array.from({length: 8}, () => ({id: 'old'}))});
  const result = await hourly.POST(request(project()));
  assert.equal(result.status, 429);
  assert.equal((await result.json()).code, 'rate_limit');
  assert.equal(hourly.calls.inserted.length + hourly.calls.emails.length, 0);
  const burst = route();
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await burst.POST(request(project({submissionId: crypto.randomUUID()})))).status);
  assert.deepEqual(statuses, [201, 201, 201, 201, 201, 429]);
});

test('contact and assistant messages use their own subjects; the transcript travels only with assistant messages', async () => {
  const contact = route();
  await contact.POST(request({kind: 'contact', submissionId: ID, lang: 'en', elapsedMs: 9000, name: 'Omar', email: 'omar@example.test', service: 'help', details: 'Please call me about a website.', consent: true}));
  assert.equal(contact.calls.emails[0].body.subject, 'New Contact Message - Manufacturing Edge (Omar)');
  assert.ok(contact.calls.emails[0].body.text.includes('English'));
  const team = route();
  await team.POST(request({kind: 'team', submissionId: ID, lang: 'ar', elapsedMs: 9000, name: 'نورة', email: 'noura@example.test', service: 'mobile-apps', details: 'أريد تطبيق حجز لصالوني', consent: true, transcript: [{role: 'user', text: 'هل تطورون تطبيقات؟'}, {role: 'assistant', text: 'نعم'}]}));
  assert.match(team.calls.emails[0].body.subject, /^New Message from the Website Assistant - Manufacturing Edge/);
  assert.ok(team.calls.emails[0].body.text.includes('Customer: هل تطورون تطبيقات؟'));
});

test('unauthorized reads and updates remain forbidden', async () => {
  const handler = route();
  assert.equal((await handler.GET()).status, 403);
  assert.equal((await handler.PATCH(new Request('http://localhost/api/inquiries', {method: 'PATCH'}))).status, 403);
});
