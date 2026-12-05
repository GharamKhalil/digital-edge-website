// قاعدة معرفة المساعد: صحة الملفات، دقة الإجابات للأسئلة المعروفة، رفض الأسئلة غير المعروفة، رسائل أخطاء مفهومة،
// وإمكانية إضافة سؤال جديد بتعديل ملف JSON فقط (دون تعديل الكود).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {loadAssistant, readKnowledgeFiles} from './kb-tools.mjs';

const fixture = JSON.parse(fs.readFileSync(new URL('./fixtures/assistant-questions.json', import.meta.url), 'utf8'));
const base = loadAssistant();
const clone = value => JSON.parse(JSON.stringify(value));
const ask = (assistant, message, pageLang = 'ar', history = []) => base.modules.respond.respond(assistant, {message, pageLang, history});

test('the knowledge base files are valid and include site content and the owner Q&A', () => {
  assert.ok(base.ok, base.errors?.join('\n'));
  for (const lang of ['ar', 'en']) {
    const ids = base.kb.entries[lang].map(entry => entry.id);
    assert.equal(new Set(ids).size, ids.length, 'unique ids in ' + lang);
    for (const required of ['about', 'company-nature', 'services-overview', 'website-vs-webapp', 'send-request', 'estimate-info', 'contact-channels', 'single-service', 'modify-website', 'sectors', 'process-stages', 'project-follow-up', 'projects-overview', 'site-faq:start', 'site-faq:existing', 'service:mobile-apps', 'service:design', 'service:ecommerce', 'service:business-systems', 'service:automation-ai', 'service:store-operations', 'service:social-media'])
      assert.ok(ids.includes(required), `${lang} has ${required}`);
    for (const entry of base.kb.entries[lang]) {
      assert.ok(!/\{\{\w+\}\}/.test(entry.answer), `${entry.id} has no unresolved placeholder`);
      for (const link of entry.links) assert.ok(link.href.startsWith('/') || link.href.startsWith('https://wa.me/') || link.href.startsWith('mailto:'), entry.id + ' link ' + link.href);
    }
  }
  assert.deepEqual(base.warnings, [], 'Arabic and English FAQ files cover the same questions');
});

test('known questions are answered by the right entry, including paraphrases, dialect and typos', () => {
  const misses = [];
  for (const [lang, question, expected] of fixture.known) {
    const reply = ask(base.assistant, question, lang);
    if (reply.entryId !== expected) misses.push(`${question} → ${reply.entryId} (expected ${expected}, confidence ${reply.confidence})`);
    else assert.equal(reply.kind, 'answer');
  }
  assert.deepEqual(misses, []);
});

test('unknown questions are never answered with invented content', () => {
  for (const [lang, question] of fixture.unknown) {
    const reply = ask(base.assistant, question, lang);
    assert.equal(reply.kind, 'unknown', question + ' → ' + reply.entryId);
    assert.equal(reply.answer, base.kb.settings.messages.unknown[lang === 'ar' && /[a-z]/i.test(question) ? 'en' : reply.lang]);
    assert.ok(reply.whatsapp.startsWith('https://wa.me/966578450649?text='));
  }
});

test('answers never mention prices, durations or guarantees that are not in the content', () => {
  for (const lang of ['ar', 'en']) for (const entry of base.kb.entries[lang]) {
    assert.ok(!/\d+\s*(ريال|ر\.س|sar|riyal|\$|usd|%)/i.test(entry.answer), entry.id + ' has no price');
    assert.ok(!/\d+\s*(يوم|أيام|أسبوع|أسابيع|شهر|أشهر|days?|weeks?|months?)\b/i.test(entry.answer), entry.id + ' has no promised duration');
  }
});

test('the WhatsApp link uses the configured number and safely encodes the question', () => {
  const {whatsappLink, whatsappDisplay} = base.modules.build;
  const question = 'سؤال فيه & و # و ? و "اقتباس"\nسطر جديد';
  const link = new URL(whatsappLink('https://wa.me/966578450649', question));
  assert.equal(link.hostname, 'wa.me');
  assert.equal(link.pathname, '/966578450649');
  assert.equal(link.searchParams.get('text'), question);
  assert.equal(whatsappLink('https://evil.example/966578450649', 'x'), '');
  assert.equal(whatsappLink('https://wa.me/12', 'x'), '');
  assert.equal(whatsappDisplay('https://wa.me/966578450649'), '+966578450649');
  const reply = ask(base.assistant, 'هل لديكم فرع في القاهرة؟');
  assert.ok(new URL(reply.whatsapp).searchParams.get('text').includes('هل لديكم فرع في القاهرة؟'));
});

test('greetings, thanks and language detection', () => {
  assert.equal(ask(base.assistant, 'السلام عليكم').kind, 'smalltalk');
  assert.equal(ask(base.assistant, 'thanks!', 'ar').kind, 'smalltalk');
  const english = ask(base.assistant, 'Do you build mobile apps?', 'ar');
  assert.equal(english.lang, 'en', 'an English question on an Arabic page gets an English answer');
  assert.ok(/[a-z]/i.test(english.answer));
});

test('project intent, contact extraction and the email policy', () => {
  const {isLeadMessage, extractContacts} = base.modules.respond;
  assert.equal(isLeadMessage('أبغى تطبيق لمطعمي'), true);
  assert.equal(isLeadMessage('I need a website for my clinic'), true);
  assert.equal(isLeadMessage('ما الخدمات التي تقدمونها؟'), false);
  assert.deepEqual(extractContacts('بريدي sara@example.test وجوالي ٠٥٠١٢٣٤٥٦٧'), {emails: ['sara@example.test'], phones: ['0501234567']});
});

test('malformed files produce clear messages that name the file and the field', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-'));
  for (const name of fs.readdirSync('knowledge-base')) if (name.endsWith('.json')) fs.copyFileSync(path.join('knowledge-base', name), path.join(directory, name));
  fs.writeFileSync(path.join(directory, 'faq.ar.json'), '{"version": 1, "language": "ar", "entries": [ {"id": "x",} ]}');
  const broken = readKnowledgeFiles(new URL('file:///' + directory.replace(/\\/g, '/') + '/'));
  assert.equal(broken.errors.length, 1);
  assert.match(broken.errors[0], /^faq\.ar\.json: صيغة JSON غير صحيحة/);
  fs.rmSync(directory, {recursive: true, force: true});

  const files = clone(base.files);
  files.faqAr.entries.push({id: 'missing-answer', category: 'start', question: 'سؤال بلا إجابة'});
  files.faqEn.entries.push({id: 'send-request', category: 'start', question: 'Duplicate', answer: 'Duplicate id'});
  files.company.entries[0].answer.ar += ' {{price}}';
  files.services.services['crypto'] = {keywords: {ar: [], en: []}, entries: []};
  const result = loadAssistant(files);
  assert.equal(result.ok, false);
  const text = result.errors.join('\n');
  assert.match(text, /faq\.ar\.json ← entries\[\d+\]/);
  const second = loadAssistant({...clone(base.files), faqEn: files.faqEn});
  assert.match(second.errors.join('\n'), /faq\.en\.json ← send-request: المعرّف مكرر/);
  const third = loadAssistant({...clone(base.files), company: files.company});
  assert.match(third.errors.join('\n'), /عنصر نائب غير معروف \{\{price\}\}/);
  const fourth = loadAssistant({...clone(base.files), services: files.services});
  assert.match(fourth.errors.join('\n'), /services\.json ← services\.crypto: خدمة غير موجودة/);
});

test('a new question added to the JSON files is answered without any code change', () => {
  const files = clone(base.files);
  files.faqAr.entries.push({id: 'working-hours', category: 'contact', question: 'ما ساعات الدوام؟', variants: ['متى تفتحون', 'اوقات العمل'], keywords: ['دوام', 'ساعات'], answer: 'إجابة تجريبية من المالكة عن ساعات الدوام.'});
  files.faqEn.entries.push({id: 'working-hours', category: 'contact', question: 'What are your working hours?', variants: ['opening hours'], keywords: ['hours'], answer: 'A test answer about working hours.'});
  const before = ask(base.assistant, 'ما هي ساعات الدوام لديكم؟');
  assert.equal(before.kind, 'unknown');
  const updated = loadAssistant(files);
  assert.ok(updated.ok, updated.errors?.join('\n'));
  const after = updated.modules.respond.respond(updated.assistant, {message: 'ما هي ساعات الدوام لديكم؟', pageLang: 'ar'});
  assert.equal(after.entryId, 'working-hours');
  assert.equal(after.answer, 'إجابة تجريبية من المالكة عن ساعات الدوام.');
  assert.equal(updated.modules.respond.respond(updated.assistant, {message: 'what are your opening hours', pageLang: 'en'}).entryId, 'working-hours');
});

test('follow-up questions use the conversation topic in both languages', () => {
  const ar = ask(base.assistant, 'كم التكلفة؟', 'ar', [{role: 'user', text: 'هل تطورون تطبيقات الجوال؟'}, {role: 'assistant', text: '...', topic: 'mobile-apps'}]);
  assert.equal(ar.entryId, 'site-faq:cost');
  assert.equal(ar.topic.id, 'mobile-apps');
  const en = ask(base.assistant, 'how long would it take?', 'en', [{role: 'user', text: 'Do you build online stores?'}, {role: 'assistant', text: '...', topic: 'ecommerce'}]);
  assert.equal(en.entryId, 'duration');
  assert.ok(en.answer.startsWith('About E-commerce Development:'));
});

test('a new off-topic question after a service conversation is not forced into that topic', () => {
  const history = [{role: 'user', text: 'هل تطورون تطبيقات الجوال؟'}, {role: 'assistant', text: '...', topic: 'mobile-apps'}];
  for (const question of ['هل تبيعون سيارات مستعملة؟', 'ما هي عاصمة فرنسا؟']) assert.equal(ask(base.assistant, question, 'ar', history).kind, 'unknown', question);
});
