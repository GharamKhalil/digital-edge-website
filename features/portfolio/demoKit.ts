'use client';
// Isolated per-visitor, per-demo sample storage. Every key lives under `de-demo:<slug>:` in the
// visitor's own browser, never touches company data, and is wiped by the shell's reset button.
import { useCallback, useState } from 'react';

export type DemoLang = 'ar' | 'en';
export type DemoProps = { lang: DemoLang; slug: string };

export const demoPrefix = (slug: string) => `de-demo:${slug}:`;

function read<T>(key: string, initial: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : initial; } catch { return initial; }
}

export function useDemoState<T>(slug: string, key: string, initial: T) {
  const full = demoPrefix(slug) + key;
  const [value, setValue] = useState<T>(() => typeof window === 'undefined' ? initial : read(full, initial));
  const set = useCallback((next: T | ((prev: T) => T)) => {
    setValue(prev => {
      const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
      try { localStorage.setItem(full, JSON.stringify(v)); } catch { /* storage unavailable: keep in memory */ }
      return v;
    });
  }, [full]);
  return [value, set] as const;
}

export function clearDemo(slug: string) {
  try {
    const prefix = demoPrefix(slug);
    Object.keys(localStorage).filter(k => k.startsWith(prefix)).forEach(k => localStorage.removeItem(k));
    Object.keys(sessionStorage).filter(k => k.startsWith(prefix)).forEach(k => sessionStorage.removeItem(k));
  } catch { /* ignore */ }
}

export function downloadFile(name: string, content: string | Blob, type = 'application/json') {
  const blob = typeof content === 'string' ? new Blob([content], { type }) : content;
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function demoId(prefix: string) {
  return prefix + '-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.floor(Math.random() * 90 + 10);
}

/** Browser speech helpers (text-to-speech and recognition) — never auto-play. */
export function speak(text: string, lang: DemoLang) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'ar' ? 'ar-SA' : 'en-US'; speechSynthesis.speak(u); return true;
}
type Recognition = { lang: string; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onerror: () => void; onend: () => void; start: () => void };
export function listen(lang: DemoLang, onText: (t: string) => void, onEnd: () => void) {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const S = w.SpeechRecognition || w.webkitSpeechRecognition; if (!S) return false;
  const r = new S(); r.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
  r.onresult = e => onText(e.results[0][0].transcript); r.onerror = onEnd; r.onend = onEnd; r.start(); return true;
}

export const sar = (n: number, lang: DemoLang) => new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-US', { maximumFractionDigits: 0 }).format(Math.round(n)) + (lang === 'ar' ? ' ر.س' : ' SAR');
export const num = (n: number, lang: DemoLang, d = 0) => new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-US', { maximumFractionDigits: d }).format(n);
