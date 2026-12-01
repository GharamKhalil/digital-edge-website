// نصوص الواجهة من ملفات الترجمة locales/ar.json وlocales/en.json.
// t('section.key') يعيد النص بلغة الصفحة، و{name} داخل النص يُستبدل بالقيمة الممررة: t('x.y', {name: 'سارة'}).
// المفاتيح مكتوبة كأنواع TypeScript، فالمفتاح غير الموجود في en.json خطأ عند الفحص قبل التشغيل.
import ar from '../../locales/ar.json';
import en from '../../locales/en.json';
import type {Lang} from '../../lib/types';
import {DEFAULT_LANGUAGE} from './language';

export type Messages = typeof en;
// الملف العربي يجب أن يحمل البنية نفسها؛ أي مفتاح ناقص فيه يوقف فحص TypeScript.
const arabic: Messages = ar;
export const dictionaries: Record<Lang, Messages> = {ar: arabic, en};

type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : T[K] extends readonly unknown[]
      ? never
      : T[K] extends object
        ? Leaves<T[K], `${Prefix}${K}.`>
        : never;
}[keyof T & string];

/** كل مفتاح نصي في ملفات الترجمة، مثل 'contact.page.whatHappensNext'. */
export type MessageKey = Leaves<Messages>;
export type MessageVars = Record<string, string | number>;

function lookup(dictionary: unknown, key: string): unknown {
  let node = dictionary;
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object') return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return node;
}

/** يستبدل {name} بالقيمة المقابلة، ويترك الأقواس غير المعروفة كما هي. */
export function formatMessage(template: string, vars?: MessageVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => Object.hasOwn(vars, name) ? String(vars[name]) : match);
}

export function translate(lang: Lang, key: MessageKey, vars?: MessageVars): string {
  const value = lookup(dictionaries[lang], key) ?? lookup(dictionaries[DEFAULT_LANGUAGE], key);
  if (typeof value !== 'string') {
    // مفتاح مفقود: يظهر المفتاح نفسه بدل نص فارغ، فيسهل اكتشافه ولا تتعطل الصفحة.
    console.warn('[i18n] Missing message key:', key);
    return key;
  }
  return formatMessage(value, vars);
}
