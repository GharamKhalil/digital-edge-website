import { env } from 'cloudflare:workers';
import { and, eq, gte, or } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '../../../db';
import { inquiries } from '../../../db/schema';
import { inquiryErrors, MAX_ATTACHMENT_BYTES, inquirySchema as schema } from '../../../lib/inquiry-validation';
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
export async function POST(req: Request) {
  if (!sameOrigin(req))
    return json({ error: inquiryErrors.origin[0], code: 'origin' }, 403); let key: string | undefined; try {
      const form = await (await readLimitedRequest(req, 2200000)).formData();
      const d = schema.parse(JSON.parse(String(form.get('data') || '{}')));
      const ip = req.headers.get('cf-connecting-ip') || 'local';
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
      const ownerKey = Array.from(new Uint8Array(digest)).map(n => n.toString(16).padStart(2, '0')).join('');
      const recent = await getDb().select({ id: inquiries.id }).from(inquiries).where(and(gte(inquiries.createdAt, new Date(Date.now() - 3600000).toISOString()), or(eq(inquiries.ownerKey, ownerKey), eq(inquiries.email, d.email))));
      if (recent.length >= 8)
        return json({ error: inquiryErrors.rate_limit[0], code: 'rate_limit' }, 429);
      const id = crypto.randomUUID();
      const file = form.get('attachment');
      if (file instanceof File && file.size) {
        if (file.size > MAX_ATTACHMENT_BYTES)
          return json({ error: inquiryErrors.file_size[0], code: 'file_size' }, 413);
        const bytes = new Uint8Array(await file.arrayBuffer());
        const mime = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 ? 'application/pdf' : bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 ? 'image/png' : bytes[0] === 0xff && bytes[1] === 0xd8 ? 'image/jpeg' : null;
        if (!mime)
          return json({ error: inquiryErrors.file_type[0], code: 'file_type' }, 400);
        if (!env.BUCKET)
          throw Error('Storage unavailable');
        key = 'private/' + id;
        await env.BUCKET.put(key, bytes, { httpMetadata: { contentType: mime }, customMetadata: { filename: file.name.slice(0, 150) } });
      }
      const text = (d.company ? 'المنشأة: ' + d.company + '\n' : '') + d.details;
      await getDb().insert(inquiries).values({ id, name: d.name, email: d.email, phone: d.phone, service: d.service, details: text, createdAt: new Date().toISOString(), ownerKey, attachment: key });
      return json({ id, ok: true }, 201);
    }
  catch (e) {
    if (e instanceof BodyTooLargeError) return json({ error: inquiryErrors.file_size[0], code: 'file_size' }, 413);
    if (key && env.BUCKET) {
      try {
        await env.BUCKET.delete(key);
      }
      catch {
        console.error('Inquiry attachment cleanup failed');
      }
    }
    const invalid = e instanceof z.ZodError || e instanceof SyntaxError;
    const code = invalid ? 'invalid' : 'save_failed';
    if (!invalid)
      console.error('Inquiry persistence failed');
    return json({ error: inquiryErrors[code][0], code }, invalid ? 400 : 503);
  }
}
