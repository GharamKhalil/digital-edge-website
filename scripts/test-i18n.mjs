// أدوات الاختبار للنصوص: قاموسا locales الحقيقيان وسياق useSite مطابق للواجهة، لتظهر في الاختبارات النصوص الفعلية لا المفاتيح.
import fs from 'node:fs';

export const dictionaries = {
  ar: JSON.parse(fs.readFileSync(new URL('../locales/ar.json', import.meta.url), 'utf8')),
  en: JSON.parse(fs.readFileSync(new URL('../locales/en.json', import.meta.url), 'utf8')),
};

export function lookup(dictionary, key) {
  return key.split('.').reduce((node, part) => node && typeof node === 'object' ? node[part] : undefined, dictionary);
}

export function formatMessage(template, vars) {
  return vars ? template.replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(vars, name) ? String(vars[name]) : match) : template;
}

export function translate(lang, key, vars) {
  const value = lookup(dictionaries[lang], key);
  if (typeof value !== 'string') throw new Error(`Missing ${lang} message: ${key}`);
  return formatMessage(value, vars);
}

/** بديل shared/site/messages في الاختبارات التي تحمّل الوحدات بخريطة استيراد صريحة. */
export const messagesModule = {dictionaries, translate, formatMessage};

/** قيمة useSite() كما يقدمها LanguageProvider. */
export function siteStub(lang = 'ar', extra = {}) {
  return {
    lang, dir: lang === 'ar' ? 'rtl' : 'ltr',
    t: (key, vars) => translate(lang, key, vars),
    pick: (ar, en) => lang === 'ar' ? ar : en,
    messages: dictionaries[lang],
    href: path => lang === 'en' ? path + (path.includes('?') ? '&' : '?') + 'lang=en' : path,
    ...extra,
  };
}

/** كل مفاتيح النصوص (الأوراق) في قاموس، مثل contact.page.whatHappensNext. */
export function leafKeys(node, prefix = '') {
  if (typeof node === 'string') return [prefix];
  if (Array.isArray(node)) return node.flatMap((item, index) => leafKeys(item, `${prefix}[${index}]`));
  return Object.entries(node).flatMap(([key, value]) => leafKeys(value, prefix ? `${prefix}.${key}` : key));
}
