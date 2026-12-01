import { env } from 'cloudflare:workers';
import { and, eq, gte, or } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../../db';
import { inquiries } from '../../../db/schema';
import { inquiryFieldErrors, MAX_ATTACHMENT_BYTES, MIN_FILL_MS, inquirySchema as schema } from '../../../lib/inquiry-validation';
import { inquiryAdminText, inquiryEmailInput, serviceLabel } from '../../../lib/inquiry-email';
import { emailConfig } from '../../../lib/email/env';
import { bytesToBase64, sendEmail } from '../../../lib/email/send';
import { inquiryEmail } from '../../../lib/email/templates';
import { createRateLimiter, hashKey } from '../../../lib/rate-limit';
import { audit, isAdmin, json, sameOrigin } from '../../../lib/server';
import { BodyTooLargeError, readLimitedRequest } from '../../../lib/request-body';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!await isAdmin())
    return json({ error: 'Unauthorized' }, 403); return json(await getDb().select().from(inquiries));
}
export async function PATCH(req: Request) {
  if (!sameOrigin(req) || !await isAdmin())
    return json({ error: 'Unauthorized' }, 403); try {
      const d = z.object({ id: z.string(), status: z.enum(['new', 'reviewing', 'contacted', 'closed']), notes: z.string().max(8000).optional() }).parse(await (await readLimitedRequest(req, 20000)).json());
      await getDb().update(inquiries).set({ status: d.status, ...(d.notes !== undefined ? { notes: d.notes } : {}) }).where(eq(inquiries.id, d.id));
      audit('inquiry.update', { id: d.id, status: d.status });
      return json({ ok: true });
    }
  catch (error) {
    if (error instanceof BodyTooLargeError) return json({ error: 'Too large' }, 413);
    return json({ error: 'Invalid request' }, 400);
  }
}
/** حذف نهائي لطلب ومرفقه (طلب صاحب البيانات أو سياسة الاحتفاظ). المرفق أولًا، فلا يبقى ملف خاص دون سجل يشير إليه. */
export async function DELETE(req: Request) {
  if (!sameOrigin(req) || !await isAdmin())
    return json({ error: 'Unauthorized' }, 403);
  const id = z.string().uuid().safeParse(new URL(req.url).searchParams.get('id'));
  if (!id.success) return json({ error: 'Invalid request' }, 400);
  try {
    const [row] = await getDb().select().from(inquiries).where(eq(inquiries.id, id.data));
    if (!row) return json({ error: 'Not found' }, 404);
    if (row.attachment) {
      if (!env.BUCKET) throw Error('Storage unavailable');
      await env.BUCKET.delete(row.attachment);
    }
    await getDb().delete(inquiries).where(eq(inquiries.id, id.data));
    audit('inquiry.delete', { id: id.data });
    return json({ ok: true });
  } catch {
    console.error('Inquiry deletion failed');
    return json({ error: 'Could not delete' }, 503);
  }
}

// خط حماية أول لكل نسخة تشغيل: 5 محاولات في الدقيقة لكل عنوان؛ الحد الدائم (8 طلبات جديدة في الساعة) من قاعدة البيانات.
const burst = createRateLimiter({ limit: 5, windowMs: 60_000 });
const HOURLY_LIMIT = 8;
type Attachment = { name: string; bytes: Uint8Array; mime: string };
/** نوع الملف من بصمته الفعلية لا من اسمه: PDF أو PNG أو JPEG فقط. */
function sniffAttachment(bytes: Uint8Array): string | null {
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return 'application/pdf';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg';
  return null;
}
function safeFileName(name: string, mime: string) {
  const base = name.replace(/[^\p{L}\p{N}._ -]+/gu, '_').slice(0, 120) || 'attachment';
  return /\.(pdf|png|jpe?g)$/i.test(base) ? base : base + (mime === 'application/pdf' ? '.pdf' : mime === 'image/png' ? '.png' : '.jpg');
}

/**
 * استقبال نماذج الموقع: تحقق صارم في الخادم، حفظ في D1 (يظهر في لوحة الإدارة)، ثم بريد إلى الشركة.
 * النجاح (201) يعني أن مزوّد البريد قبل الرسالة. إعادة الإرسال بالرقم نفسه لا تكرر الطلب ولا البريد.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ code: 'origin' }, 403);
  const ownerKey = await hashKey(req.headers.get('cf-connecting-ip') || 'local');
  const quick = burst(ownerKey);
  if (!quick.allowed) return json({ code: 'rate_limit', retryAfter: quick.retryAfter }, 429);
  let form: FormData;
  try {
    form = await (await readLimitedRequest(req, 2200000)).formData();
  } catch (error) {
    return error instanceof BodyTooLargeError ? json({ code: 'file_size' }, 413) : json({ code: 'invalid' }, 400);
  }
  let raw: unknown;
  try { raw = JSON.parse(String(form.get('data') || '{}')); } catch { return json({ code: 'invalid' }, 400); }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return json({ code: 'invalid', fields: inquiryFieldErrors(parsed.error) }, 400);
  const d = parsed.data;
  if (d.elapsedMs !== undefined && d.elapsedMs < MIN_FILL_MS) return json({ code: 'too_fast' }, 400);
  const service = serviceLabel(d.service);
  if (!service) return json({ code: 'invalid', fields: { service: 'invalid' } }, 400);
  // سجل المحادثة يرافق رسائل المساعد فقط.
  if (d.transcript && d.kind !== 'team') return json({ code: 'invalid' }, 400);

  let attachment: Attachment | undefined;
  const file = form.get('attachment');
  if (file instanceof File && file.size) {
    if (d.kind === 'team') return json({ code: 'invalid' }, 400);
    if (file.size > MAX_ATTACHMENT_BYTES) return json({ code: 'file_size' }, 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mime = sniffAttachment(bytes);
    if (!mime) return json({ code: 'file_type' }, 400);
    attachment = { name: safeFileName(file.name, mime), bytes, mime };
  }

  const id = d.submissionId;
  const now = new Date();
  let key: string | undefined;
  try {
    const db = getDb();
    const [existing] = await db.select({ id: inquiries.id, email: inquiries.email }).from(inquiries).where(eq(inquiries.id, id));
    // الرقم نفسه ببريد مختلف ليس إعادة محاولة.
    if (existing && existing.email !== d.email) return json({ code: 'invalid' }, 409);
    if (!existing) {
      const recent = await db.select({ id: inquiries.id }).from(inquiries).where(and(gte(inquiries.createdAt, new Date(now.getTime() - 3600000).toISOString()), or(eq(inquiries.ownerKey, ownerKey), eq(inquiries.email, d.email))));
      if (recent.length >= HOURLY_LIMIT) return json({ code: 'rate_limit' }, 429);
    }
    if (attachment) {
      if (!env.BUCKET) throw Error('Storage unavailable');
      key = 'private/' + id;
      await env.BUCKET.put(key, attachment.bytes, { httpMetadata: { contentType: attachment.mime }, customMetadata: { filename: attachment.name } });
    }
    const values = { name: d.name, email: d.email, phone: d.phone, service: d.service, details: inquiryAdminText(d), ...(key ? { attachment: key } : {}) };
    if (existing) await db.update(inquiries).set(values).where(eq(inquiries.id, id));
    else await db.insert(inquiries).values({ id, ...values, createdAt: now.toISOString(), ownerKey });
  } catch {
    if (key && env.BUCKET) {
      try { await env.BUCKET.delete(key); } catch { console.error('Inquiry attachment cleanup failed'); }
    }
    console.error('Inquiry persistence failed');
    return json({ code: 'save_failed' }, 503);
  }

  const config = emailConfig();
  if (!config.ok) {
    console.error('Inquiry email is not configured: ' + config.detail);
    return json({ code: 'email_unavailable', id }, 503);
  }
  const message = inquiryEmail(inquiryEmailInput(d, { id, submittedAt: now, service, attachmentName: attachment?.name }),
    attachment ? [{ filename: attachment.name, content: bytesToBase64(attachment.bytes) }] : undefined);
  const result = await sendEmail(message, config.config);
  if (!result.ok) {
    console.error('Inquiry email failed: ' + result.reason + ' ' + result.detail);
    return json({ code: result.reason === 'invalid_config' || result.reason === 'not_configured' ? 'email_unavailable' : 'delivery_failed', id }, result.reason === 'rejected' ? 502 : 503);
  }
  audit('inquiry.received', { id, kind: d.kind, delivery: result.delivery });
  return json({ ok: true, id, delivery: result.delivery }, 201);
}
