// إرسال البريد من الخادم فقط. المزوّد الافتراضي Resend عبر HTTPS (يعمل داخل Cloudflare Workers دون SMTP).
// المفاتيح تُقرأ من متغيرات البيئة السرية ولا تصل إلى المتصفح. التفاصيل والإعداد: docs/EMAIL-SETUP-AR.md.
import {headerValue, isPlainEmail} from './escape';
import type {OutgoingEmail} from './templates';

export type EmailProvider = 'resend' | 'log';
export type EmailConfig = {provider: EmailProvider; apiKey: string; from: string; to: string[]};
export type EmailConfigResult = {ok: true; config: EmailConfig} | {ok: false; reason: 'not_configured' | 'invalid_config'; detail: string};
export type EmailEnv = {EMAIL_PROVIDER?: string; EMAIL_API_KEY?: string; EMAIL_FROM?: string; EMAIL_TO?: string};
export type SendResult =
  | {ok: true; delivery: 'sent' | 'logged'; id: string}
  | {ok: false; reason: 'not_configured' | 'invalid_config' | 'rejected' | 'unavailable'; detail: string};

export const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const SEND_TIMEOUT_MS = 10_000;

/** "الاسم <email@domain>" أو "email@domain" فقط؛ يرفض أي صيغة قد تحقن ترويسة. */
export function isValidSender(value: string): boolean {
  const match = /^([^<>\r\n]{1,80})<([^<>\s]+)>$/.exec(value.trim());
  return match ? isPlainEmail(match[2]) : isPlainEmail(value.trim());
}

/**
 * يقرأ إعداد البريد. التطوير المحلي فقط يسمح بالمزوّد log (يطبع الرسالة في سجل الخادم دون إرسال).
 * المستلم الافتراضي هو بريد الشركة في config/contact.ts إذا لم يُحدد EMAIL_TO.
 */
export function readEmailConfig(env: EmailEnv, development: boolean, fallbackTo: string): EmailConfigResult {
  const provider = (env.EMAIL_PROVIDER?.trim().toLowerCase() || (env.EMAIL_API_KEY ? 'resend' : '')) as EmailProvider | '';
  const to = (env.EMAIL_TO?.trim() || fallbackTo).split(',').map(item => item.trim()).filter(Boolean);
  if (!provider) return {ok: false, reason: 'not_configured', detail: 'EMAIL_PROVIDER / EMAIL_API_KEY are not set'};
  if (provider !== 'resend' && provider !== 'log') return {ok: false, reason: 'invalid_config', detail: 'EMAIL_PROVIDER must be "resend" (or "log" in local development)'};
  if (provider === 'log' && !development) return {ok: false, reason: 'invalid_config', detail: 'EMAIL_PROVIDER=log is only allowed in local development'};
  if (!to.length || to.length > 10 || !to.every(isPlainEmail)) return {ok: false, reason: 'invalid_config', detail: 'EMAIL_TO must be one or more valid addresses separated by commas'};
  const from = env.EMAIL_FROM?.trim() || (provider === 'log' ? 'Digital Edge <dev@localhost.test>' : '');
  if (!from || !isValidSender(from)) return {ok: false, reason: 'invalid_config', detail: 'EMAIL_FROM must look like "Digital Edge <noreply@your-domain.com>"'};
  const apiKey = env.EMAIL_API_KEY?.trim() ?? '';
  if (provider === 'resend' && !/^re_[A-Za-z0-9_-]{8,}$/.test(apiKey)) return {ok: false, reason: provider === 'resend' && !apiKey ? 'not_configured' : 'invalid_config', detail: 'EMAIL_API_KEY must be a Resend API key (starts with re_)'};
  return {ok: true, config: {provider, apiKey, from, to}};
}

/** يرسل رسالة واحدة. لا يعيد نجاحًا إلا إذا قبلها المزوّد وأعاد رقمها. */
export async function sendEmail(message: OutgoingEmail, config: EmailConfig, fetchImpl: typeof fetch = fetch): Promise<SendResult> {
  if (config.provider === 'log') {
    // وضع التطوير: الرسالة كاملة في سجل الخادم، ولا يُدّعى أنها أُرسلت.
    console.info('[email:log] Not sent (development log mode)\n' + JSON.stringify({to: config.to, subject: message.subject, replyTo: message.replyTo, attachments: message.attachments?.map(file => file.filename)}, null, 2) + '\n' + message.text);
    return {ok: true, delivery: 'logged', id: 'log-' + crypto.randomUUID()};
  }
  const body: Record<string, unknown> = {from: config.from, to: config.to, subject: headerValue(message.subject, 200), html: message.html, text: message.text};
  if (message.replyTo && isPlainEmail(message.replyTo)) body.reply_to = [message.replyTo];
  if (message.attachments?.length) body.attachments = message.attachments;
  const headers: Record<string, string> = {Authorization: 'Bearer ' + config.apiKey, 'Content-Type': 'application/json'};
  // يمنع تكرار الرسالة عند إعادة المحاولة بالطلب نفسه خلال 24 ساعة.
  if (message.idempotencyKey) headers['Idempotency-Key'] = message.idempotencyKey.slice(0, 256);
  try {
    const response = await fetchImpl(RESEND_ENDPOINT, {method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(SEND_TIMEOUT_MS)});
    const payload = await response.json().catch(() => null) as {id?: unknown; message?: unknown; name?: unknown} | null;
    if (response.ok && payload && typeof payload.id === 'string') return {ok: true, delivery: 'sent', id: payload.id};
    const detail = `HTTP ${response.status}${payload && typeof payload.name === 'string' ? ' ' + payload.name : ''}${payload && typeof payload.message === 'string' ? ': ' + payload.message.slice(0, 200) : ''}`;
    // 4xx غير 429: الإعداد أو الرسالة مرفوضة (مفتاح خاطئ، نطاق غير موثق...). 429 و5xx: مؤقت.
    return {ok: false, reason: response.status >= 400 && response.status < 500 && response.status !== 429 ? 'rejected' : 'unavailable', detail};
  } catch (error) {
    return {ok: false, reason: 'unavailable', detail: error instanceof Error ? error.name + ': ' + error.message.slice(0, 200) : 'network error'};
  }
}

/** يحوّل بايتات المرفق إلى Base64 على دفعات (يتجنب تجاوز حد المكدس مع الملفات الكبيرة). */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  return btoa(binary);
}
