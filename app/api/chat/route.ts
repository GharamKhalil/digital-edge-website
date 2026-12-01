import {chatReplySchema, chatRequestSchema as schema} from '../../../features/assistant/contract';
import {getAssistant} from '../../../features/assistant/knowledge';
import {CONTACT_SHARED, extractContacts, respond} from '../../../features/assistant/knowledge/respond';
import {createChatLimiter} from '../../../features/assistant/rate-limit';
import {chatEmailPolicy, emailConfig} from '../../../lib/email/env';
import {notificationReason} from '../../../features/assistant/notify';
import {sendEmail} from '../../../lib/email/send';
import {chatEmail} from '../../../lib/email/templates';
import {createRateLimiter, hashKey} from '../../../lib/rate-limit';
import {sameOrigin, json} from '../../../lib/server';
import {BodyTooLargeError, readLimitedRequest} from '../../../lib/request-body';
export const dynamic = 'force-dynamic';

const limit = createChatLimiter();
// حدود البريد من المحادثة: تمنع إغراق صندوق الشركة برسائل آلية.
const emailsPerVisitor = createRateLimiter({limit: 10, windowMs: 3600_000});
const emailsPerConversation = createRateLimiter({limit: 8, windowMs: 3600_000});

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({code: 'origin'}, 403);
  let data;
  try {
    data = schema.parse(JSON.parse(await (await readLimitedRequest(req, 24_000)).text()));
  } catch (error) {
    return error instanceof BodyTooLargeError ? json({code: 'too_large'}, 413) : json({code: 'invalid'}, 400);
  }
  const visitor = await hashKey(req.headers.get('cf-connecting-ip') || 'local');
  const result = limit(visitor);
  if (!result.allowed) return Response.json({code: 'rate_limit', retryAfter: result.retryAfter}, {status: 429, headers: {'Cache-Control': 'no-store', 'Retry-After': String(result.retryAfter)}});

  let assistant;
  try {
    assistant = getAssistant();
  } catch (error) {
    // ملف معرفة غير صالح: رسالة مفهومة في سجل الخادم (وnpm run kb:check يعرضها قبل النشر).
    console.error(error instanceof Error ? error.message : 'Knowledge base failed to load');
    return json({code: 'unavailable'}, 503);
  }
  const reply = respond(assistant, {message: data.message, pageLang: data.lang, history: data.history});
  const contacts = extractContacts(data.message);
  const reason = notificationReason(chatEmailPolicy(), reply, contacts);
  let notified = false;
  if (reason && emailsPerVisitor(visitor).allowed && emailsPerConversation(data.conversationId).allowed) {
    const config = emailConfig();
    if (config.ok) {
      const historyContacts = extractContacts(data.history.filter(item => item.role === 'user').map(item => item.text).join('\n'));
      const sent = await sendEmail(chatEmail({
        reason, conversationId: data.conversationId, messageId: data.messageId, submittedAt: new Date(), lang: reply.lang,
        topic: reply.topic ? assistant.kb.topics.find(topic => topic.id === reply.topic!.id)?.name : undefined,
        question: data.message, answer: reply.kind === 'unknown' ? undefined : reply.answer,
        transcript: [...data.history.map(item => ({role: item.role, text: item.text})), {role: 'user' as const, text: data.message}, {role: 'assistant' as const, text: reply.answer}],
        contacts: {emails: [...new Set([...contacts.emails, ...historyContacts.emails])], phones: [...new Set([...contacts.phones, ...historyContacts.phones])]},
        page: data.page,
      }), config.config);
      notified = sent.ok;
      if (!sent.ok) console.error('Chat notification email failed: ' + sent.reason + ' ' + sent.detail);
    } else console.error('Chat notification skipped, email is not configured: ' + config.detail);
  }
  const messages = assistant.kb.settings.messages;
  // لا نقول للعميل إن رسالته وصلت للفريق إلا إذا قبل مزوّد البريد الرسالة فعلًا.
  const answer = reply.entryId === CONTACT_SHARED ? reply.answer + ' ' + (notified ? messages.contactNotified : messages.contactNotSent)[reply.lang]
    : reply.kind === 'unknown' && notified ? reply.answer + ' ' + messages.unknownNotified[reply.lang] : reply.answer;
  return json(chatReplySchema.parse({...reply, answer, notified}));
}
