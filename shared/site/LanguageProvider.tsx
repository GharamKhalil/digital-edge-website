'use client';
import {createContext, useContext, useEffect, useInsertionEffect} from 'react';
import type {Lang} from '../../lib/types';
import {LANGUAGE_COOKIE, LANGUAGE_STORAGE_KEY, languageHref} from './language';
import {clearPrepaintTheme, initializeTheme} from './theme';

type SiteLanguage = {lang: Lang; t: (ar: string, en: string) => string; href: (path: string) => string};
const LanguageContext = createContext<SiteLanguage | null>(null);
export function useSite() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('Site language provider is missing');
  return value;
}
export function LanguageProvider({lang, children}: {lang: Lang; children: React.ReactNode}) {
  useEffect(() => {
    document.cookie = `${LANGUAGE_COOKIE}=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, lang); } catch { /* التخزين اختياري */ }
  }, [lang]);
  useInsertionEffect(() => {
    initializeTheme();
    clearPrepaintTheme();
  }, []);
  return <LanguageContext.Provider value={{lang, t: (ar, en) => lang === 'ar' ? ar : en, href: path => languageHref(path, lang)}}>{children}</LanguageContext.Provider>;
}
