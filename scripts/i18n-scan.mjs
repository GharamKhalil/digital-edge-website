// المرحلة 10: فحص عقد الترجمة. كل نص واجهة يُكتب زوجًا t('عربي','English') في المكوّن نفسه (قرار موثق في PHASE-10-REPORT)،
// وهذا الفحص يمنع الأخطاء التي لا يمسكها TypeScript: نص فارغ، أو عربية في خانة الإنجليزية، أو خانة عربية بلا حرف عربي.
import fs from 'node:fs';
import path from 'node:path';

export const ARABIC = /[؀-ۿ]/;
const quoted = String.raw`'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"`;
const pair = new RegExp(String.raw`\bt\(\s*(?:${quoted})\s*,\s*(?:${quoted})\s*\)`, 'g');

/** نصوص عربية مقصودة دون حرف عربي (رموز أو أسماء علامات تُكتب بالإنجليزية في اللغتين). */
const LATIN_IN_BOTH = new Set(['DIGITAL EDGE', 'FAQ', 'AI', 'UI/UX', 'SEO', 'API']);

export function sourceFiles(roots = ['app', 'features', 'shared', 'components']) {
  const files = [];
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (/\.(tsx?|mjs)$/.test(file)) files.push(file);
    }
  };
  for (const root of roots) if (fs.existsSync(root)) walk(root);
  return files;
}

export function translationPairs(source) {
  return [...source.matchAll(pair)].map(match => ({ar: match[1] ?? match[2], en: match[3] ?? match[4]}));
}

/** أزواج معكوسة عمدًا: زر تبديل اللغة يُسمّى بلغة الوجهة (Header.tsx، ملف محمي). */
const TARGET_LANGUAGE_LABELS = new Set(['Switch to English|التبديل إلى العربية']);

/** يعيد وصفًا لكل زوج مخالف؛ قائمة فارغة تعني أن العقد سليم. */
export function pairProblems({ar, en}) {
  const problems = [];
  if (TARGET_LANGUAGE_LABELS.has(ar + '|' + en)) return problems;
  if (!ar.trim() || !en.trim()) problems.push('empty');
  else {
    if (ARABIC.test(en)) problems.push('arabic-in-english');
    if (!ARABIC.test(ar) && !LATIN_IN_BOTH.has(ar.trim()) && !/^[\d\s.,:/·•—–+%()-]*$/.test(ar)) problems.push('no-arabic-in-arabic');
  }
  return problems;
}

/** يمر على كل كائن {ar, en} في بيانات المحتوى (نصوص أو قوائم نصوص). */
export function bilingualProblems(value, where = '') {
  const problems = [];
  const visit = (node, at) => {
    if (Array.isArray(node)) return node.forEach((item, index) => visit(item, at + '[' + index + ']'));
    if (!node || typeof node !== 'object') return;
    if ('ar' in node && 'en' in node) {
      const ar = [node.ar].flat(), en = [node.en].flat();
      if (ar.length !== en.length) problems.push(at + ': ' + ar.length + ' Arabic items vs ' + en.length + ' English');
      ar.forEach((text, index) => {
        if (typeof text !== 'string' || typeof en[index] !== 'string') return;
        for (const problem of pairProblems({ar: text, en: en[index]})) problems.push(at + ': ' + problem + ' (' + text.slice(0, 40) + ' / ' + en[index].slice(0, 40) + ')');
      });
    }
    for (const [key, child] of Object.entries(node)) if (key !== 'ar' && key !== 'en') visit(child, at + '.' + key);
  };
  visit(value, where);
  return problems;
}

// ---- ملفات الترجمة (إطلاق 2026-12): نصوص الواجهة في locales/ar.json وlocales/en.json ----

/** مفاتيح نسخة اللغة المعكوسة عمدًا (زر التبديل يُكتب بلغة الوجهة). */
const TARGET_LANGUAGE_KEYS = new Set(['site.header.switchLanguage', 'site.header.languageShort']);

/** كل الأوراق النصية مع مساراتها، مثل contact.page.nextSteps[0]. */
export function localeLeaves(node, prefix = '') {
  if (typeof node === 'string') return [[prefix, node]];
  if (Array.isArray(node)) return node.flatMap((item, index) => localeLeaves(item, `${prefix}[${index}]`));
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([key, value]) => localeLeaves(value, prefix ? `${prefix}.${key}` : key));
  return [[prefix, node]];
}

const placeholders = text => [...String(text).matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort().join(',');

/** يقارن ملفي الترجمة: المفاتيح نفسها، العناصر النائبة نفسها، لا نص فارغ، وكل لغة بخطها. */
export function localeProblems(ar, en) {
  const problems = [];
  const arabic = new Map(localeLeaves(ar)), english = new Map(localeLeaves(en));
  for (const key of arabic.keys()) if (!english.has(key)) problems.push('en.json is missing ' + key);
  for (const key of english.keys()) if (!arabic.has(key)) problems.push('ar.json is missing ' + key);
  for (const [key, arText] of arabic) {
    const enText = english.get(key);
    if (typeof arText !== 'string' || typeof enText !== 'string') { if (english.has(key)) problems.push(key + ': non-text value'); continue; }
    if (!arText.trim() || !enText.trim()) { problems.push(key + ': empty'); continue; }
    if (placeholders(arText) !== placeholders(enText)) problems.push(key + ': placeholders differ ({' + placeholders(arText) + '} vs {' + placeholders(enText) + '})');
    if (TARGET_LANGUAGE_KEYS.has(key)) continue;
    for (const problem of pairProblems({ar: arText, en: enText})) problems.push(key + ': ' + problem);
  }
  return problems;
}

/** المفاتيح المستخدمة في الكود بصيغة t('section.key'). */
/** يحذف التعليقات قبل الفحص (أمثلة الاستخدام في التعليقات ليست نصوصًا معروضة). */
export function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

export function messageKeysUsed(source) {
  return [...stripComments(source).matchAll(/\bt\(\s*['"]([a-zA-Z][\w-]*(?:\.[\w-]+)+)['"]/g)].map(match => match[1]);
}

/** نصوص مكتوبة داخل المكونات بدل ملفات الترجمة: t('عربي','English') أو pick('عربي','English'). */
export function inlinePairs(source) {
  return [...source.matchAll(/\b(?:t|pick)\(\s*(['"`])[^'"`]*\1\s*,\s*(['"`])[^'"`]*\2\s*\)/g)].map(match => match[0].slice(0, 80));
}
