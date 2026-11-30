// اختيار اللون قبل الرسم الأول؛ تبقى هذه القيم مشتركة مع زر التبديل.
export const THEME_STORAGE_KEY = 'manufacturing-edge-theme';
export type Theme = 'light' | 'dark';
export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
  return stored === 'light' || stored === 'dark' ? stored : prefersDark ? 'dark' : 'light';
}
export function initializeTheme() {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem('manufacturing-edge-theme');
  }
  catch { }
  const dark = stored === 'dark' || (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}
export const themeInitScript = '(' + initializeTheme.toString() + ')();';

// ننسخ قواعد الوضع الداكن إلى ورقة مؤقتة عبر CSSOM؛ لا تتغير سمات HTML قبل مطابقة React.
export const themePrepaintScript = '(' + function () {
  let stored: string | null = null;
  try { stored = localStorage.getItem('manufacturing-edge-theme'); } catch { /* نستخدم تفضيل الجهاز */ }
  if (!(stored === 'dark' || (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches))) return;
  const sheet = (document.getElementById('prepaint-theme') as HTMLStyleElement | null)?.sheet;
  if (!sheet) return;
  const dark = /\[data-theme\s*=\s*['"]?dark['"]?\]/g;
  const copy = (rules: CSSRuleList, wrappers: string[] = []) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && dark.test(rule.selectorText)) {
        dark.lastIndex = 0;
        const selector = rule.selectorText.replace(dark, ':root');
        let text = `${selector}{${rule.style.cssText}}`;
        for (const wrapper of [...wrappers].reverse()) text = `${wrapper}{${text}}`;
        sheet.insertRule(text, sheet.cssRules.length);
      } else if (rule instanceof CSSImportRule && rule.styleSheet) {
        copy(rule.styleSheet.cssRules, wrappers);
      } else if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule) {
        copy(rule.cssRules, [...wrappers, rule.cssText.slice(0, rule.cssText.indexOf('{')).trim()]);
      }
      dark.lastIndex = 0;
    }
  };
  for (const source of Array.from(document.styleSheets)) {
    if (source === sheet) continue;
    try { copy(source.cssRules); } catch { /* ورقة خارجية لا تسمح بقراءتها */ }
  }
  sheet.insertRule(':root{color-scheme:dark}', sheet.cssRules.length);
}.toString() + ')();';

export function clearPrepaintTheme() {
  const sheet = (document.getElementById('prepaint-theme') as HTMLStyleElement | null)?.sheet;
  if (sheet) while (sheet.cssRules.length) sheet.deleteRule(0);
}
