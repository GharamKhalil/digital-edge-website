// طبقة البريد دون إرسال حقيقي: الإعداد، تنظيف المحتوى، قوالب الرسائل، وطلبات Resend مع مزوّد وهمي.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadTs} from './load-ts.mjs';

const load = file => loadTs(new URL('../' + file, import.meta.url));
const escape = load('lib/email/escape.ts');
const templates = load('lib/email/templates.ts');
const send = load('lib/email/send.ts');

test('customer text cannot inject HTML, hidden direction marks or extra headers', () => {
  assert.equal(escape.escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escape.headerValue('Hello\r\nBcc: victim@example.test'), 'Hello Bcc: victim@example.test');
  assert.equal(escape.cleanText('a\u0000b‮c\r\nd'), 'abc\nd');
  assert.equal(escape.isPlainEmail('sara@example.test'), true);
  for (const bad of ['sara@', 'a b@example.test', 'x@y', 'Name <x@example.test>', 'x@example.test,y@example.test']) assert.equal(escape.isPlainEmail(bad), false, bad);
});

test('email configuration requires real Resend settings in production and allows log only in development', () => {
  const {readEmailConfig} = send;
  assert.equal(readEmailConfig({}, false, 'digitaledge.sa2026@gmail.com').reason, 'not_configured');
  assert.equal(readEmailConfig({EMAIL_PROVIDER: 'log'}, false, 'digitaledge.sa2026@gmail.com').reason, 'invalid_config');
  const local = readEmailConfig({EMAIL_PROVIDER: 'log'}, true, 'digitaledge.sa2026@gmail.com');
  assert.equal(local.ok, true);
  assert.deepEqual(local.config.to, ['digitaledge.sa2026@gmail.com']);
  assert.equal(readEmailConfig({EMAIL_PROVIDER: 'resend', EMAIL_FROM: 'Digital Edge <noreply@example.test>'}, false, 'digitaledge.sa2026@gmail.com').reason, 'not_configured');
  assert.equal(readEmailConfig({EMAIL_API_KEY: 'not-a-key', EMAIL_FROM: 'Digital Edge <noreply@example.test>'}, false, 'digitaledge.sa2026@gmail.com').reason, 'invalid_config');
  assert.equal(readEmailConfig({EMAIL_API_KEY: 're_test_key_123456', EMAIL_FROM: 'Digital Edge <noreply@example.test>\r\nBcc: x@y.z'}, false, 'digitaledge.sa2026@gmail.com').reason, 'invalid_config');
  assert.equal(readEmailConfig({EMAIL_API_KEY: 're_test_key_123456', EMAIL_FROM: 'Digital Edge <noreply@example.test>', EMAIL_TO: 'not-an-email'}, false, 'x@example.test').reason, 'invalid_config');
  const ready = readEmailConfig({EMAIL_API_KEY: 're_test_key_123456', EMAIL_FROM: 'Digital Edge <onboarding@resend.dev>'}, false, 'digitaledge.sa2026@gmail.com');
  assert.deepEqual(ready, {ok: true, config: {provider: 'resend', apiKey: 're_test_key_123456', from: 'Digital Edge <onboarding@resend.dev>', to: ['digitaledge.sa2026@gmail.com']}});
  assert.deepEqual(readEmailConfig({EMAIL_API_KEY: 're_test_key_123456', EMAIL_FROM: 'noreply@example.test', EMAIL_TO: 'a@example.test, b@example.test'}, false, 'x@example.test').config.to, ['a@example.test', 'b@example.test']);
});

const CONFIG = {provider: 'resend', apiKey: 're_test_key_123456', from: 'Digital Edge <noreply@example.test>', to: ['digitaledge.sa2026@gmail.com']};
const MESSAGE = {subject: 'Subject', html: '<p>x</p>', text: 'x', replyTo: 'client@example.test', idempotencyKey: 'inquiry/1'};

test('sendEmail reports success only when Resend returns an id, and classifies failures', async () => {
  let request;
  const ok = await send.sendEmail(MESSAGE, CONFIG, async (url, init) => { request = {url, init}; return Response.json({id: 'abc'}); });
  assert.deepEqual(ok, {ok: true, delivery: 'sent', id: 'abc'});
  assert.equal(request.url, 'https://api.resend.com/emails');
  assert.equal(request.init.method, 'POST');
  assert.equal(request.init.headers['Idempotency-Key'], 'inquiry/1');
  const payload = JSON.parse(request.init.body);
  assert.deepEqual(payload.reply_to, ['client@example.test']);
  assert.equal(payload.from, CONFIG.from);
  assert.equal((await send.sendEmail(MESSAGE, CONFIG, async () => Response.json({name: 'validation_error', message: 'domain'}, {status: 403}))).reason, 'rejected');
  assert.equal((await send.sendEmail(MESSAGE, CONFIG, async () => Response.json({}, {status: 429}))).reason, 'unavailable');
  assert.equal((await send.sendEmail(MESSAGE, CONFIG, async () => Response.json({}, {status: 500}))).reason, 'unavailable');
  assert.equal((await send.sendEmail(MESSAGE, CONFIG, async () => { throw new TypeError('network down'); })).reason, 'unavailable');
  assert.equal((await send.sendEmail(MESSAGE, CONFIG, async () => Response.json({ok: true}))).ok, false, 'a 200 without an id is not a confirmed send');
});

test('log mode prints the email locally and says it was logged, not sent', async () => {
  const lines = [];
  const original = console.info;
  console.info = line => lines.push(line);
  try {
    const result = await send.sendEmail(MESSAGE, {...CONFIG, provider: 'log', apiKey: ''});
    assert.equal(result.delivery, 'logged');
  } finally { console.info = original; }
  assert.match(lines[0], /Not sent \(development log mode\)/);
});

test('inquiry email contains every answer with bilingual labels and the reply-to address', () => {
  const email = templates.inquiryEmail({
    kind: 'project', id: 'id-1', submittedAt: new Date('2026-12-01T09:30:00Z'), lang: 'en', name: 'Sara', email: 'sara@example.test', phone: '+966 50 123 4567', company: 'QA Co',
    service: {ar: 'تطوير تطبيقات الجوال', en: 'Mobile App Development'}, details: 'A booking app\nwith two lines', audience: {ar: 'العملاء', en: 'Customers'}, stage: {ar: 'مشروع جديد', en: 'New project'},
    features: [{ar: 'إشعارات', en: 'Notifications'}], budget: 'TBD', timeline: 'Q2', reference: 'smile-clinic', attachmentName: 'brief.pdf',
  });
  assert.equal(email.subject, 'New Project Request - Manufacturing Edge (Sara)');
  assert.equal(email.replyTo, 'sara@example.test');
  for (const expected of ['Sara', 'sara@example.test', '+966 50 123 4567', 'QA Co', 'Mobile App Development', 'Customers', 'New project', 'Notifications', 'TBD', 'Q2', 'smile-clinic', 'brief.pdf', 'id-1', 'Asia/Riyadh', 'الميزانية', 'Budget', 'المدة الزمنية', 'Timeline'])
    assert.ok(email.text.includes(expected), 'text includes ' + expected);
  assert.ok(email.html.includes('A booking app<br>with two lines'));
});

test('chat email explains the reason, includes the transcript and the shared contact details', () => {
  const email = templates.chatEmail({
    reason: 'unanswered', conversationId: 'c-1', messageId: 'm-1', submittedAt: new Date(), lang: 'ar', question: 'هل تبيعون سيارات؟',
    transcript: [{role: 'user', text: 'مرحبا'}, {role: 'assistant', text: 'أهلًا'}], contacts: {emails: ['a@example.test'], phones: ['0501234567']}, page: '/services',
  });
  assert.equal(email.subject, 'Unanswered Chatbot Question - Manufacturing Edge');
  assert.equal(email.idempotencyKey, 'chat/c-1/m-1');
  for (const expected of ['هل تبيعون سيارات؟', 'knowledge-base', 'a@example.test', '0501234567', 'العربية', '/services', 'Customer: مرحبا', 'Assistant: أهلًا']) assert.ok(email.text.includes(expected) || email.html.includes(expected), expected);
});

test('attachments are encoded to base64 in chunks', () => {
  const bytes = new Uint8Array(70000).map((_, index) => index % 251);
  assert.equal(send.bytesToBase64(bytes), Buffer.from(bytes).toString('base64'));
});
