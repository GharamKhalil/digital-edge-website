// اللغة (تحديدها وروابطها وحفظها) ومسار /api/chat مع قاعدة المعرفة الحقيقية ومزوّد بريد وهمي.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import ts from 'typescript';
import {z} from 'zod';
import {loadTs} from './load-ts.mjs';
import {loadAssistant} from './kb-tools.mjs';
import {createChatLimiter, CHAT_LIMIT, CHAT_WINDOW_MS} from '../features/assistant/rate-limit.ts';
import * as language from '../shared/site/language.ts';
import * as body from '../lib/request-body.ts';

const {resolveLanguage, languageHref, switchLanguageHref, languageCookie, languageFromCookieHeader, legacyLanguageMigrationScript, directionOf} = language;
const loadModule = (file, stubs = {}) => loadTs(new URL('../' + file, import.meta.url), {stubs: {zod: {z}, ...stubs}});

test('language precedence: explicit ?lang, then the saved cookie, then Arabic', () => {
  for (const [requested, saved, expected] of [[null, 'en', 'en'], ['ar', 'en', 'ar'], ['en', 'ar', 'en'], [null, null, 'ar'], ['invalid', 'ar', 'ar'], ['fr', 'en', 'en'], [undefined, 'xx', 'ar']]) assert.equal(resolveLanguage(requested, saved), expected);
  assert.equal(directionOf('ar'), 'rtl');
  assert.equal(directionOf('en'), 'ltr');
});

test('localized links keep query and hash; the switch link always names the target language', () => {
  assert.equal(languageHref('/work?sort=latest#projects', 'en'), '/work?sort=latest&lang=en#projects');
  assert.equal(languageHref('/work?lang=en&sort=latest#projects', 'ar'), '/work?sort=latest#projects');
  assert.equal(switchLanguageHref('/services', '', 'en'), '/services?lang=en');
  assert.equal(switchLanguageHref('/work', 'sort=latest&lang=en', 'ar'), '/work?sort=latest&lang=ar');
});

test('the language cookie is saved for a year on every path and parsed back safely', () => {
  assert.equal(languageCookie('en'), 'digital-edge-language=en; Path=/; Max-Age=31536000; SameSite=Lax');
  assert.equal(languageFromCookieHeader('theme=dark; digital-edge-language=en'), 'en');
  assert.equal(languageFromCookieHeader('digital-edge-language=fr'), null);
  assert.equal(languageFromCookieHeader(''), null);
  assert.equal(language.languageFromRequest(new Request('http://localhost/api/x', {headers: {cookie: 'digital-edge-language=en'}})), 'en');
  assert.equal(language.languageFromRequest(new Request('http://localhost/api/x')), 'ar');
});

test('legacy localStorage preference migrates only without an explicit language or valid cookie', () => {
  for (const [search, cookie, saved, redirect] of [['', '', 'en', true], ['?lang=ar', '', 'en', false], ['', 'digital-edge-language=ar', 'en', false], ['', '', 'ar', false]]) {
    let destination;
    vm.runInNewContext(legacyLanguageMigrationScript, {URL, location: {href: 'https://example.test/work' + search + '#projects', replace: value => destination = value}, document: {cookie, createElement: () => ({}), head: {appendChild: () => {}}}, localStorage: {getItem: () => saved}});
    assert.equal(destination, redirect ? 'https://example.test/work?lang=en#projects' : undefined);
  }
  let removed = false;
  vm.runInNewContext(legacyLanguageMigrationScript, {URL, location: {href: 'https://example.test/', replace: () => { throw Error('blocked'); }}, document: {cookie: '', createElement: () => ({remove: () => { removed = true; }}), head: {appendChild: () => {}}}, localStorage: {getItem: () => 'en'}});
  assert.equal(removed, true);
});

test('proxy.ts sets the request language, saves explicit choices and redirects saved English documents', () => {
  const source = fs.readFileSync('proxy.ts', 'utf8');
  assert.ok(!fs.existsSync('middleware.ts'), 'only one of proxy.ts / middleware.ts may exist (Vinext rejects both)');
  assert.match(source, /export function proxy\(/);
  assert.match(source, /LANGUAGE_HEADER/);
  assert.match(source, /NextResponse\.redirect\(url, 307\)/);
  assert.match(source, /response\.cookies\.set\(LANGUAGE_COOKIE/);
});

test('chat limiter isolates keys, blocks bursts and resets expired windows', () => {
  const limit = createChatLimiter(); for (let i = 0; i < CHAT_LIMIT; i++) assert.equal(limit('one', 0).allowed, true);
  assert.equal(limit('one', 1).allowed, false); assert.equal(limit('two', 1).allowed, true); assert.equal(limit('one', CHAT_WINDOW_MS).allowed, true);
});

const kb = loadAssistant();
assert.ok(kb.ok, 'knowledge base loads');
const contract = loadModule('features/assistant/contract.ts');
const templates = loadModule('lib/email/templates.ts');
const send = loadModule('lib/email/send.ts');
const CONFIG = {ok: true, config: {provider: 'resend', apiKey: 're_test_key_123456', from: 'Digital Edge <noreply@example.test>', to: ['digitaledge.sa2026@gmail.com']}};

function chatRoute({policy = 'important', config = CONFIG, provider} = {}) {
  const emails = [];
  const fetchMock = async (url, init) => { emails.push(JSON.parse(init.body)); return provider ? provider() : Response.json({id: 'email_' + emails.length}); };
  const imports = {
    '../../../features/assistant/contract': contract,
    '../../../features/assistant/knowledge': {getAssistant: () => kb.assistant},
    '../../../features/assistant/knowledge/respond': kb.modules.respond,
    '../../../features/assistant/rate-limit': {createChatLimiter},
    '../../../features/assistant/notify': loadModule('features/assistant/notify.ts'),
    '../../../lib/email/env': {chatEmailPolicy: () => policy, emailConfig: () => config},
    '../../../lib/email/send': {...send, sendEmail: (message, cfg) => send.sendEmail(message, cfg, fetchMock)},
    '../../../lib/email/templates': templates,
    '../../../lib/rate-limit': loadModule('lib/rate-limit.ts'),
    '../../../lib/request-body': body,
    '../../../lib/server': {sameOrigin: req => !req.headers.get('origin') || req.headers.get('origin') === new URL(req.url).origin, json: (data, status = 200) => Response.json(data, {status})},
  };
  const exports = {};
  const js = ts.transpileModule(fs.readFileSync('app/api/chat/route.ts', 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(js, {exports, require: name => { assert.ok(name in imports, name); return imports[name]; }, crypto, Response, Request, TextEncoder, URL, Intl, console: {error: () => {}, warn: () => {}}});
  return {POST: exports.POST, emails};
}
const conversationId = '22222222-3333-4444-8555-666666666666';
const ask = (message, extra = {}, headers = {}) => new Request('http://localhost/api/chat', {method: 'POST', headers, body: JSON.stringify({message, lang: 'ar', conversationId, messageId: crypto.randomUUID(), page: '/services', ...extra})});

test('chat route validates origin, UTF-8 size, schema and usage limits', async () => {
  const handler = chatRoute();
  assert.equal((await handler.POST(ask('services', {}, {origin: 'https://other.test'}))).status, 403);
  const base = {conversationId, messageId: crypto.randomUUID()};
  for (const payload of ['{bad', {...base, message: 'x'}, {...base, message: 'x'.repeat(601)}, {...base, message: 'services', lang: 'fr'}, {...base, message: 'services', extra: true}, {message: 'services'}, {...base, message: 'hi', page: 'https://evil.example'}])
    assert.equal((await handler.POST(new Request('http://localhost/api/chat', {method: 'POST', body: typeof payload === 'string' ? payload : JSON.stringify(payload)}))).status, 400);
  assert.equal((await handler.POST(new Request('http://localhost/api/chat', {method: 'POST', body: 'ع'.repeat(13000)}))).status, 413);
  for (let i = 0; i < CHAT_LIMIT; i++) { const response = await handler.POST(ask('ما الخدمات التي تقدمونها؟')); assert.equal(response.status, 200); assert.ok(contract.chatReplySchema.safeParse(await response.json()).success); }
  const denied = await handler.POST(ask('ما الخدمات التي تقدمونها؟')); assert.equal(denied.status, 429); assert.ok(Number(denied.headers.get('Retry-After')) > 0);
});

test('a known question is answered from the knowledge base without emailing the team', async () => {
  const handler = chatRoute();
  const reply = await (await handler.POST(ask('هل تطورون تطبيقات الجوال؟'))).json();
  assert.equal(reply.kind, 'answer');
  assert.equal(reply.entryId, 'service:mobile-apps');
  assert.equal(reply.notified, false);
  assert.equal(handler.emails.length, 0);
});

test('an unknown question gets the honest fallback, a WhatsApp link with the question, and is emailed to the team', async () => {
  const handler = chatRoute();
  const reply = await (await handler.POST(ask('هل تبيعون سيارات مستعملة؟'))).json();
  assert.equal(reply.kind, 'unknown');
  assert.ok(reply.answer.startsWith('لم أتمكن من العثور على إجابة دقيقة لهذا السؤال، ويسعد فريقنا بمساعدتك مباشرة.'));
  assert.ok(reply.answer.includes('أرسلتُ سؤالك إلى الفريق'));
  assert.equal(reply.notified, true);
  const link = new URL(reply.whatsapp);
  assert.equal(link.origin + link.pathname, 'https://wa.me/966578450649');
  assert.ok(link.searchParams.get('text').includes('هل تبيعون سيارات مستعملة؟'));
  assert.equal(handler.emails.length, 1);
  assert.match(handler.emails[0].subject, /^Unanswered Chatbot Question - Manufacturing Edge/);
  assert.ok(handler.emails[0].text.includes('هل تبيعون سيارات مستعملة؟'));
  assert.deepEqual(handler.emails[0].to, ['digitaledge.sa2026@gmail.com']);
});

test('the fallback never claims the team was notified when email is unavailable', async () => {
  for (const handler of [chatRoute({config: {ok: false, reason: 'not_configured', detail: 'missing'}}), chatRoute({provider: () => Response.json({}, {status: 500})})]) {
    const reply = await (await handler.POST(ask('هل تبيعون سيارات مستعملة؟'))).json();
    assert.equal(reply.kind, 'unknown');
    assert.equal(reply.notified, false);
    assert.ok(!reply.answer.includes('أرسلتُ'));
    assert.ok(reply.whatsapp, 'WhatsApp stays available');
  }
});

test('project requests and shared contact details reach the team, with the conversation history', async () => {
  const handler = chatRoute();
  const lead = await (await handler.POST(ask('أريد متجر إلكتروني لمحل عطور', {history: [{role: 'user', text: 'مرحبا'}, {role: 'assistant', text: 'أهلًا بك!'}]}))).json();
  assert.equal(lead.lead, true);
  assert.equal(lead.notified, true);
  assert.match(handler.emails[0].subject, /^Chatbot Project Inquiry - Manufacturing Edge/);
  assert.ok(handler.emails[0].text.includes('Customer: مرحبا'));
  const shared = await (await handler.POST(ask('هذا بريدي omar@example.test ورقمي 0501234567 للتواصل'))).json();
  assert.equal(shared.notified, true);
  assert.ok(shared.answer.includes('شكرًا لمشاركة بيانات تواصلك') && shared.answer.includes('أرسلتُها إلى الفريق'));
  const email = handler.emails[1];
  assert.match(email.subject, /Contact Details/);
  assert.ok(email.text.includes('omar@example.test') && email.text.includes('0501234567'));
  assert.deepEqual(email.reply_to, ['omar@example.test']);
});

test('CHAT_EMAIL_POLICY: off sends nothing, all sends every message, and a conversation cannot flood the inbox', async () => {
  const off = chatRoute({policy: 'off'});
  await off.POST(ask('هل تبيعون سيارات مستعملة؟'));
  assert.equal(off.emails.length, 0);
  const all = chatRoute({policy: 'all'});
  const reply = await (await all.POST(ask('ما الخدمات التي تقدمونها؟'))).json();
  assert.equal(reply.notified, true);
  assert.match(all.emails[0].subject, /^New Chatbot Message/);
  const flood = chatRoute();
  for (let i = 0; i < 11; i++) await flood.POST(ask('هل تبيعون سيارات مستعملة رقم ' + i + '؟'));
  assert.equal(flood.emails.length, 8, 'eight emails per conversation per hour');
});

test('follow-up questions keep the conversation topic', async () => {
  const handler = chatRoute();
  const reply = await (await handler.POST(ask('وكم يستغرق؟', {history: [{role: 'user', text: 'هل تطورون تطبيقات الجوال؟'}, {role: 'assistant', text: 'نعم', topic: 'mobile-apps'}]}))).json();
  assert.equal(reply.entryId, 'duration');
  assert.equal(reply.topic.id, 'mobile-apps');
  assert.ok(reply.answer.startsWith('بخصوص تطوير تطبيقات الجوال:'));
});
