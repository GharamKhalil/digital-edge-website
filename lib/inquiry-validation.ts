import { z } from 'zod';
// عقد واحد لنماذج الموقع الثلاثة (بدء مشروع، تواصل معنا، رسالة للفريق من المساعد).
// يتحقق منه المتصفح لعرض الأخطاء فورًا، ثم يتحقق منه الخادم مرة أخرى قبل الحفظ والإرسال؛ تحقق المتصفح لا يكفي وحده.

export const INQUIRY_KINDS = ['project', 'contact', 'team'] as const;
export const AUDIENCES = ['customers', 'employees', 'businesses', 'multiple'] as const;
export const PROJECT_STAGES = ['new', 'existing'] as const;
/** وظائف مبدئية يختارها العميل؛ القائمة الثانية تظهر لخدمة الأتمتة والذكاء الاصطناعي. */
export const GENERAL_FEATURES = ['admin-dashboard', 'user-accounts', 'online-payments', 'notifications', 'reports', 'multi-language'] as const;
export const AUTOMATION_FEATURES = ['tool-integration', 'document-processing', 'internal-assistant', 'approvals'] as const;
export const FEATURES = [...GENERAL_FEATURES, ...AUTOMATION_FEATURES] as const;
export type InquiryKind = typeof INQUIRY_KINDS[number];
export type Audience = typeof AUDIENCES[number];
export type ProjectStage = typeof PROJECT_STAGES[number];
export type Feature = typeof FEATURES[number];

export const MAX_ATTACHMENT_BYTES = 2000000;
/** أقل زمن معقول لتعبئة النموذج؛ الإرسال الأسرع غالبًا آلي. */
export const MIN_FILL_MS = 2500;
/** حد الروابط داخل الوصف؛ الرسائل المزدحمة بالروابط نمط شائع للرسائل المزعجة. */
export const MAX_LINKS = 5;

/** يحوّل الأرقام العربية والفارسية إلى أرقام لاتينية. */
export function normalizeDigits(value: string): string {
  return value.replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06F0));
}

/** رقم هاتف دولي أو محلي: أرقام مع + ومسافات وأقواس وشرطات، ومن 7 إلى 15 رقمًا. */
export function isValidPhone(value: string): boolean {
  const text = normalizeDigits(value).trim();
  if (!/^\+?[\d\s().-]+$/.test(text)) return false;
  const digits = text.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function countLinks(text: string): number {
  return text.match(/https?:\/\/|www\./gi)?.length ?? 0;
}

const phone = z.string().trim().max(40).transform(normalizeDigits).refine(value => value === '' || isValidPhone(value), {message: 'phone'});
const optionalText = (max: number) => z.string().trim().max(max).optional().default('');

export const transcriptSchema = z.array(z.object({role: z.enum(['user', 'assistant']), text: z.string().trim().min(1).max(1200)}).strict()).max(30);

export const inquirySchema = z.object({
  kind: z.enum(INQUIRY_KINDS),
  /** يولده المتصفح لكل طلب ويبقى ثابتًا عند إعادة المحاولة، فلا يتكرر الحفظ أو البريد. */
  submissionId: z.string().uuid(),
  lang: z.enum(['ar', 'en']),
  /** الزمن بين فتح النموذج والإرسال (مللي ثانية). */
  elapsedMs: z.number().int().min(0).max(30 * 24 * 3600 * 1000).optional(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().max(200).pipe(z.email()),
  phone: phone.optional().default(''),
  company: optionalText(150),
  service: z.string().trim().min(1).max(100),
  details: z.string().trim().min(10).max(8000).refine(text => countLinks(text) <= MAX_LINKS, {message: 'links'}),
  audience: z.enum(AUDIENCES).optional(),
  stage: z.enum(PROJECT_STAGES).optional(),
  features: z.array(z.enum(FEATURES)).max(FEATURES.length).optional().default([]),
  budget: optionalText(100),
  timeline: optionalText(100),
  reference: z.string().trim().max(120).regex(/^[\w-]*$/).optional().default(''),
  transcript: transcriptSchema.optional(),
  consent: z.literal(true),
  /** حقل مخفي للبرامج الآلية؛ يجب أن يبقى فارغًا. */
  website: z.string().max(0).optional().default(''),
}).strict();
export type InquiryInput = z.input<typeof inquirySchema>;
export type InquiryData = z.output<typeof inquirySchema>;

/** الحقول التي يعرض النموذج رسالة خطأ بجانبها. */
export type InquiryField = 'name' | 'email' | 'phone' | 'service' | 'details' | 'consent';
const FIELD_ORDER: InquiryField[] = ['service', 'details', 'name', 'email', 'phone', 'consent'];

/** يحول أخطاء التحقق إلى رمز لكل حقل (مثل details: 'links')؛ يستخدمه المتصفح والخادم. */
export function inquiryFieldErrors(error: z.ZodError): Partial<Record<InquiryField, string>> {
  const result: Partial<Record<InquiryField, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== 'string' || !FIELD_ORDER.includes(field as InquiryField) || result[field as InquiryField]) continue;
    result[field as InquiryField] = issue.message === 'links' || issue.message === 'phone' ? issue.message : issue.code === 'too_small' ? 'short' : issue.code === 'too_big' ? 'long' : 'invalid';
  }
  return result;
}

/** يتحقق من مجموعة حقول فقط (لخطوات النموذج المتعدد) ويعيد أخطاءها مرتبة. */
export function validateInquiryFields(values: Partial<Record<InquiryField, unknown>>, fields: InquiryField[]): Partial<Record<InquiryField, string>> {
  const shape = inquirySchema.shape;
  const errors: Partial<Record<InquiryField, string>> = {};
  for (const field of fields) {
    const result = z.object({[field]: shape[field]}).safeParse({[field]: values[field]});
    if (!result.success) Object.assign(errors, inquiryFieldErrors(result.error));
  }
  return errors;
}

export function firstInvalidField(errors: Partial<Record<InquiryField, string>>): InquiryField | undefined {
  return FIELD_ORDER.find(field => errors[field]);
}

// لا يُقبل نجاح HTTP وحده؛ الخادم يعيد هذا الإيصال بعد الحفظ وقبول مزوّد البريد للرسالة.
export const inquiryReceiptSchema = z.object({ ok: z.literal(true), id: z.string().uuid(), delivery: z.enum(['sent', 'logged']) });
/** رموز أخطاء الخادم؛ نصوصها في locales تحت inquiry.errors. */
export const INQUIRY_ERROR_CODES = ['invalid', 'too_fast', 'file_size', 'file_type', 'rate_limit', 'save_failed', 'origin', 'email_unavailable', 'delivery_failed'] as const;
export type InquiryErrorCode = typeof INQUIRY_ERROR_CODES[number];
export function inquiryErrorCode(value: unknown): InquiryErrorCode {
  return (INQUIRY_ERROR_CODES as readonly string[]).includes(String(value)) ? value as InquiryErrorCode : 'delivery_failed';
}
