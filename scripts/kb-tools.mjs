// أدوات Node لقاعدة معرفة المساعد: قراءة ملفات knowledge-base من القرص مباشرة، والتحقق منها، وبناء المساعد.
// يستخدمها: npm run kb:check، وnpm run kb:ask، واختبارات scripts/knowledge.test.mjs.
import fs from 'node:fs';
import * as zod from 'zod';
import {loadTs} from './load-ts.mjs';

export const KNOWLEDGE_FILES = {
  settings: 'settings.json', company: 'company.json', contact: 'contact.json', services: 'services.json',
  projects: 'projects.json', synonyms: 'synonyms.json', faqAr: 'faq.ar.json', faqEn: 'faq.en.json',
};

/** يقرأ الملفات؛ خطأ صيغة JSON يُعاد برسالة تذكر اسم الملف وموضع الخطأ. */
export function readKnowledgeFiles(directory = new URL('../knowledge-base/', import.meta.url)) {
  const files = {};
  const errors = [];
  for (const [key, name] of Object.entries(KNOWLEDGE_FILES)) {
    const url = new URL(name, directory);
    if (!fs.existsSync(url)) { errors.push(`${name}: الملف غير موجود في مجلد knowledge-base`); continue; }
    const text = fs.readFileSync(url, 'utf8').replace(/^﻿/, '');
    try { files[key] = JSON.parse(text); }
    catch (error) { errors.push(`${name}: صيغة JSON غير صحيحة — ${error.message}. تأكد من الفواصل بين العناصر وعلامات التنصيص المزدوجة "".`); }
  }
  return {files, errors};
}

export function knowledgeModules() {
  const base = new URL('../features/assistant/knowledge/', import.meta.url);
  return {
    schema: loadTs(new URL('schema.ts', base), {stubs: {zod}}),
    build: loadTs(new URL('build.ts', base)),
    respond: loadTs(new URL('respond.ts', base)),
    site: loadTs(new URL('site.ts', base)),
    search: loadTs(new URL('search.ts', base)),
  };
}

/** يتحقق ويبني المساعد من الملفات على القرص (أو من ملفات معدّلة للاختبار). */
export function loadAssistant(override) {
  const modules = knowledgeModules();
  const read = override ? {files: override, errors: []} : readKnowledgeFiles();
  if (read.errors.length) return {ok: false, errors: read.errors, warnings: [], modules};
  const result = modules.schema.validateKnowledgeFiles(read.files, modules.site.knownIds());
  if (!result.ok) return {ok: false, errors: result.errors, warnings: result.warnings, modules};
  const kb = modules.build.buildKnowledgeBase(result.files, modules.site.siteContent());
  return {ok: true, kb, assistant: modules.respond.createAssistant(kb), warnings: result.warnings, modules, files: read.files};
}
