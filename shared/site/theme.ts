// اختيار اللون قبل الرسم الأول؛ تبقى هذه القيم مشتركة مع زر التبديل.
export const THEME_STORAGE_KEY = 'manufacturing-edge-theme';
export type Theme = 'light' | 'dark';
export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
  return stored === 'light' || stored === 'dark' ? stored : prefersDark ? 'dark' : 'light';
}
export const themeInitScript = '(' + function() {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem('manufacturing-edge-theme');
  }
  catch { }
  const dark = stored === 'dark' || (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}.toString() + ')();';
