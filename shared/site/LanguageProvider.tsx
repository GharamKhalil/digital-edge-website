'use client';
// سياق اللغة الوحيد للواجهة. اللغة تأتي من الخادم (proxy.ts ← التخطيط الجذري)، فيطابق الترطيبُ HTML المرسل.
// التبديل بين اللغتين تحميل كامل للصفحة (رابط ?lang=...)، فيُرسم كل شيء من جديد بالاتجاه والخط الصحيحين.
import {useSearchParams} from 'next/navigation';
import {createContext, useContext, useEffect, useMemo} from 'react';
import type {Lang} from '../../lib/types';
import {directionOf, isLanguage, languageCookie, languageFromCookieHeader, languageHref, LANGUAGE_PARAM, LANGUAGE_STORAGE_KEY, resolveLanguage} from './language';
import {dictionaries, translate, type MessageKey, type Messages, type MessageVars} from './messages';

export type SiteLanguage = {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  /** نص واجهة من locales/{ar,en}.json. */
  t: (key: MessageKey, vars?: MessageVars) => string;
  /** يختار قيمة بيانات محتوى ثنائية اللغة (مثل service.ar / service.en) بلغة الصفحة. */
  pick: <T>(ar: T, en: T) => T;
  /** قاموس اللغة الحالية للقوائم والنصوص المركبة (مصفوفات وكائنات في ملفات الترجمة). */
  messages: Messages;
  /** رابط داخلي يحافظ على لغة الصفحة. */
  href: (path: string) => string;
};

const LanguageContext = createContext<SiteLanguage | null>(null);

export function useSite(): SiteLanguage {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('Site language provider is missing');
  return value;
}

/** يبقي التفضيل المحفوظ مطابقًا للصفحة المعروضة، ويعيد تحميل الصفحة إذا طلب الرابط لغة أخرى. */
function useLanguageSync(lang: Lang) {
  const params = useSearchParams();
  const requested = params.get(LANGUAGE_PARAM);
  useEffect(() => {
    document.cookie = languageCookie(lang);
    try { localStorage.removeItem(LANGUAGE_STORAGE_KEY); } catch { /* التخزين اختياري */ }
  }, [lang]);
  useEffect(() => {
    // تنقل داخلي إلى رابط بلغة مختلفة: نطلب الصفحة من الخادم حتى تتغير لغة HTML واتجاهها وخطها معًا.
    // مرة واحدة لكل رابط: إن أعاد الخادم اللغة نفسها (إعداد خاطئ) لا ندخل في حلقة إعادة تحميل.
    const guard = 'digital-edge-language-reload:' + window.location.href;
    try {
      if (!isLanguage(requested) || requested === lang) { sessionStorage.removeItem(guard); return; }
      if (sessionStorage.getItem(guard)) return;
      sessionStorage.setItem(guard, '1');
    } catch {
      if (!isLanguage(requested) || requested === lang) return;
    }
    window.location.reload();
  }, [requested, lang]);
  useEffect(() => {
    // الرجوع إلى صفحة محفوظة في ذاكرة المتصفح (bfcache) بعد تغيير اللغة في صفحة أخرى.
    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      const expected = resolveLanguage(new URLSearchParams(window.location.search).get(LANGUAGE_PARAM), languageFromCookieHeader(document.cookie));
      if (expected !== document.documentElement.lang) window.location.reload();
    }
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);
}

export function LanguageProvider({lang, children}: {lang: Lang; children: React.ReactNode}) {
  useLanguageSync(lang);
  const value = useMemo<SiteLanguage>(() => ({
    lang,
    dir: directionOf(lang),
    t: (key, vars) => translate(lang, key, vars),
    pick: (ar, en) => lang === 'ar' ? ar : en,
    messages: dictionaries[lang],
    href: path => languageHref(path, lang),
  }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
