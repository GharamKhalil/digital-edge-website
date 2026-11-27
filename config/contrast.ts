// حساب نسبة التباين وفق WCAG 2.2 (المعادلة الرسمية للسطوع النسبي). يُستخدم في اختبار الرموز التصميمية.
// النص العادي يحتاج 4.5:1 على الأقل، والنص الكبير (24px أو 18.66px عريض) وحدود عناصر الواجهة ومؤشر التركيز 3:1.

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of a #RRGGBB colour. */
export function luminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) throw new Error(`Expected #RRGGBB, got ${hex}`);
  const value = parseInt(match[1], 16);
  const [r, g, b] = [value >> 16, (value >> 8) & 255, value & 255].map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string): number {
  const [a, b] = [luminance(foreground), luminance(background)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

export const AA_TEXT = 4.5;
export const AA_LARGE_OR_UI = 3;
