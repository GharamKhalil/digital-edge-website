// تنظيف كل نص يدخل رسالة البريد: لا HTML منفذ، ولا أسطر جديدة في الترويسات، ولا محارف تحكم مخفية.

const HTML_ENTITIES: Record<string, string> = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;'};

/** يحوّل النص إلى HTML آمن؛ أي وسم يكتبه العميل يظهر نصًا ولا يُفسَّر. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"'`]/g, char => HTML_ENTITIES[char]);
}

/** يزيل محارف التحكم (عدا السطر الجديد والجدولة) ومحارف الاتجاه الخفية التي قد تخدع القارئ. */
export function cleanText(value: string, maxLength = 8000): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[‪-‮⁦-⁩]/g, '')
    .replace(/\r\n?/g, '\n')
    .slice(0, maxLength)
    .trim();
}

/** قيمة ترويسة (عنوان الرسالة، اسم المرسل): سطر واحد دون CR/LF يمنع حقن ترويسات إضافية. */
export function headerValue(value: string, maxLength = 180): string {
  return cleanText(value, maxLength * 2).replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').slice(0, maxLength).trim();
}

/** بريد إلكتروني صالح بصيغة بسيطة صارمة (دون أسماء عرض أو أقواس أو فواصل). */
export function isPlainEmail(value: string): boolean {
  return value.length <= 200 && /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/.test(value);
}

/** نص متعدد الأسطر داخل HTML: يُهرَّب ثم تتحول الأسطر إلى <br>. */
export function multilineHtml(value: string): string {
  return escapeHtml(value).replace(/\n/g, '<br>');
}
