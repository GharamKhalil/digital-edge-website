// قراءة إعداد البريد من متغيرات Cloudflare (الخادم فقط). القيم السرية تُضبط في .dev.vars محليًا وفي أسرار الاستضافة للإنتاج.
import {env} from 'cloudflare:workers';
import {contact} from '../../config/contact';
import {readEmailConfig, type EmailConfigResult} from './send';

import type {ChatEmailPolicy} from '../../features/assistant/notify';
export type {ChatEmailPolicy};

export function emailConfig(): EmailConfigResult {
  return readEmailConfig(env, import.meta.env.DEV, contact.email);
}

/** متى يُرسل الروبوت بريدًا: important (افتراضي) = الأسئلة غير المجابة وطلبات المشاريع وبيانات التواصل، all = كل رسالة، off = لا شيء. */
export function chatEmailPolicy(): ChatEmailPolicy {
  const value = env.CHAT_EMAIL_POLICY?.trim().toLowerCase();
  return value === 'all' || value === 'off' ? value : 'important';
}
