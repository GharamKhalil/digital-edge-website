import {z} from 'zod';
// عقد واجهة المحادثة بين المتصفح و/api/chat. الخادم يرفض أي حقل غير متوقع، والمتصفح يتحقق من الرد قبل عرضه.

export const chatHistorySchema = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string().trim().min(1).max(1200),
  /** الخدمة التي تحدث عنها رد المساعد، ليتذكر سياق المحادثة. */
  topic: z.string().trim().regex(/^[a-z-]{2,40}$/).optional(),
}).strict();

export const chatRequestSchema = z.object({
  message: z.string().trim().min(2).max(600),
  lang: z.enum(['ar', 'en']).default('ar'),
  /** رقم المحادثة الحالية (يولده المتصفح، ولا يُحفظ فيه شيء). */
  conversationId: z.string().uuid(),
  messageId: z.string().uuid(),
  /** الصفحة التي فُتحت منها المحادثة (مسار داخلي فقط). */
  page: z.string().trim().max(300).regex(/^\/[^\s]*$/).optional(),
  history: z.array(chatHistorySchema).max(12).default([]),
}).strict();

const href = z.string().max(2000).refine(value => (value.startsWith('/') && !value.startsWith('//')) || value.startsWith('https://wa.me/') || value.startsWith('mailto:'));
export const chatReplySchema = z.object({
  mode: z.literal('local'),
  kind: z.enum(['answer', 'unknown', 'smalltalk']),
  lang: z.enum(['ar', 'en']),
  answer: z.string().min(1).max(5000),
  links: z.array(z.object({label: z.string().min(1).max(180), href})).max(4),
  topic: z.object({id: z.string(), label: z.string()}).nullable(),
  entryId: z.string().nullable(),
  confidence: z.number().min(0).max(1),
  suggestions: z.array(z.string().max(300)).max(3),
  whatsapp: z.string().startsWith('https://wa.me/').max(4000).nullable(),
  lead: z.boolean(),
  /** أُرسلت الرسالة إلى بريد الفريق (يُعرض للعميل فقط إذا تأكد الإرسال). */
  notified: z.boolean(),
});
export type ChatReply = z.infer<typeof chatReplySchema>;
export type ChatHistoryItem = z.infer<typeof chatHistorySchema>;
