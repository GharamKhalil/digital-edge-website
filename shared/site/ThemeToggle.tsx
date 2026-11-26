'use client';
// يبقى لون الصفحة محددًا قبل hydration؛ الزر يحفظ التفضيل فقط.
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useSite } from './Site';
import { resolveTheme, THEME_STORAGE_KEY, type Theme } from './theme';
export default function ThemeToggle() {
  const { t } = useSite();
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(THEME_STORAGE_KEY);
      }
      catch { }
      const next = resolveTheme(saved, media.matches);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
      setTheme(next);
    };
    media.addEventListener('change', sync);
    window.addEventListener('storage', sync);
    return () => { media.removeEventListener('change', sync); window.removeEventListener('storage', sync); };
  }, []);
  function toggle() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    }
    catch { }
    setTheme(next);
  }
  return <button type="button" className="theme-toggle" onClick={toggle} aria-label={theme === 'dark' ? t('تفعيل الوضع الفاتح', 'Use light mode') : t('تفعيل الوضع الداكن', 'Use dark mode')} aria-pressed={theme === 'dark'}>
    <Sun className="theme-sun" size={19} />
    <Moon className="theme-moon" size={19} />
  </button>;
}
