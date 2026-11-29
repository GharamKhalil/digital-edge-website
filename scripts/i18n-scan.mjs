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
