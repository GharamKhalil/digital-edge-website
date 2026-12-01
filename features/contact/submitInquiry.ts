// إرسال نموذج إلى /api/inquiries من المتصفح. النجاح فقط حين يعيد الخادم إيصالًا صحيحًا (حُفظ الطلب وقبل مزوّد البريد الرسالة).
import {inquiryErrorCode, inquiryReceiptSchema, type InquiryErrorCode, type InquiryField} from '../../lib/inquiry-validation';
import type {MessageKey} from '../../shared/site/messages';

export type FieldErrors = Partial<Record<InquiryField, string>>;
export type SubmitOutcome =
  | {ok: true; id: string; delivery: 'sent' | 'logged'}
  | {ok: false; code: InquiryErrorCode | 'connection'; fields?: FieldErrors};

export async function submitInquiry(data: Record<string, unknown>, attachment?: File | null): Promise<SubmitOutcome> {
  const body = new FormData();
  body.append('data', JSON.stringify(data));
  if (attachment) body.append('attachment', attachment);
  let response: Response;
  try {
    response = await fetch('/api/inquiries', {method: 'POST', body, signal: AbortSignal.timeout(30000)});
  } catch {
    return {ok: false, code: 'connection'};
  }
  const payload: unknown = await response.json().catch(() => null);
  const receipt = inquiryReceiptSchema.safeParse(payload);
  if (response.ok && receipt.success) return {ok: true, id: receipt.data.id, delivery: receipt.data.delivery};
  const record = payload && typeof payload === 'object' ? payload as {code?: unknown; fields?: unknown} : {};
  const code = record.code !== undefined ? inquiryErrorCode(record.code) : response.status === 429 ? 'rate_limit' : 'delivery_failed';
  const fields = record.fields && typeof record.fields === 'object' ? record.fields as FieldErrors : undefined;
  return {ok: false, code, fields};
}

/** مفتاح رسالة الخطأ المناسبة لحقل ورمز خطأ. */
export function fieldErrorKey(field: InquiryField, code: string): MessageKey {
  if (field === 'details') return code === 'long' ? 'inquiry.fieldErrors.detailsLong' : code === 'links' ? 'inquiry.fieldErrors.detailsLinks' : 'inquiry.fieldErrors.detailsShort';
  return `inquiry.fieldErrors.${field}`;
}

export function serverErrorKey(code: InquiryErrorCode | 'connection'): MessageKey {
  return `inquiry.errors.${code}`;
}
