// متى تُرسل رسالة المحادثة إلى بريد الفريق. السياسة من متغير البيئة CHAT_EMAIL_POLICY (important | all | off).
import type {AssistantReply} from './knowledge/respond';
import type {ChatEmailReason} from '../../lib/email/templates';
export type ChatEmailPolicy = 'important' | 'all' | 'off';

/** هل تُرسل هذه الرسالة إلى بريد الفريق؟ (السياسة في CHAT_EMAIL_POLICY). */
export function notificationReason(policy: ChatEmailPolicy, reply: Pick<AssistantReply, 'kind' | 'lead'>, contacts: {emails: string[]; phones: string[]}): ChatEmailReason | null {
  if (policy === 'off') return null;
  if (reply.kind === 'unknown') return 'unanswered';
  if (reply.lead) return 'lead';
  if (contacts.emails.length || contacts.phones.length) return 'contact';
  return policy === 'all' ? 'message' : null;
}

