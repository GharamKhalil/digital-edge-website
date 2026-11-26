import { z } from 'zod';
// قواعد مشتركة للنموذج والخادم؛ لا تعوّض تحقق الخادم أو الحفظ الفعلي.
export const inquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().max(40).optional().default(''),
  company: z.string().max(150).optional(),
  service: z.string().min(1).max(100),
  details: z.string().trim().min(10).max(8000),
  consent: z.literal(true),
  website: z.string().max(0).optional(),
});
export const contactSchema = inquirySchema.pick({ name: true, email: true });
export const detailsSchema = inquirySchema.pick({ details: true });
export const MAX_ATTACHMENT_BYTES = 2000000;
// لا يُقبل نجاح HTTP وحده؛ الخادم يعيد هذا الإيصال بعد اكتمال الإدخال.
export const inquiryReceiptSchema = z.object({ ok: z.literal(true), id: z.string().uuid() });
export const inquiryErrors = {
  invalid: ['يرجى مراجعة الحقول والموافقة على الخصوصية.', 'Please review the fields and agree to the privacy policy.'],
  file_size: ['الحد الأقصى للمرفق ٢ ميجابايت.', 'The attachment must be no larger than 2 MB.'],
  file_type: ['المسموح PDF أو PNG أو JPG فقط.', 'Only PDF, PNG and JPG attachments are allowed.'],
  rate_limit: ['وصلت للحد المؤقت. حاول لاحقًا.', 'Too many requests. Please try again later.'],
  save_failed: ['تعذر حفظ الطلب الآن. حاول مرة أخرى.', 'Your inquiry could not be saved. Please try again.'],
  origin: ['تعذر التحقق من مصدر الطلب. أعد تحميل الصفحة.', 'The request origin could not be verified. Please reload the page.'],
} satisfies Record<string, [
  string,
  string
]>;
