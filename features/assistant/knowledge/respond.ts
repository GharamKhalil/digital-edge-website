// صياغة رد المساعد: يفهم التحية والشكر وطلبات المشاريع، ويتذكر موضوع المحادثة، ويختار أقرب إجابة موثوقة،
// وإذا لم يجد إجابة بثقة كافية يقول ذلك صراحة ويعرض واتساب برسالة جاهزة تتضمن السؤال. لا يخترع إجابات.
import type {Lang} from '../../../lib/types';
import {whatsappLink, type KnowledgeBase, type KnowledgeEntry, type KnowledgeLink} from './build';
import {buildIndex, queryTerms, search, type SearchHit, type SearchIndex} from './search';
import {detectLanguage, normalizeText, tokenize} from './text';

export type HistoryItem = {role: 'user' | 'assistant'; text: string; topic?: string};
export type AssistantReply = {
  mode: 'local';
  kind: 'answer' | 'unknown' | 'smalltalk';
  lang: Lang;
  answer: string;
  links: KnowledgeLink[];
  topic: {id: string; label: string} | null;
  entryId: string | null;
  confidence: number;
  suggestions: string[];
  whatsapp: string | null;
  lead: boolean;
};
export type Assistant = {kb: KnowledgeBase; indexes: Record<Lang, SearchIndex>};
/** معرّف رد «شكرًا على بيانات التواصل». */
export const CONTACT_SHARED = 'contact-shared';

export function createAssistant(kb: KnowledgeBase): Assistant {
  return {kb, indexes: {ar: buildIndex(kb.entries.ar, kb.synonyms), en: buildIndex(kb.entries.en, kb.synonyms)}};
}

const GREETING = /^(?:(?:ال)?سلام(?: عليكم)?(?: ورحمه الله)?(?: وبركاته)?|مرحبا|مرحبتين|اهلا(?: وسهلا)?|هلا(?: والله)?|هاي|صباح الخير|مساء الخير|hi|hello|hey|good (?:morning|afternoon|evening)|greetings)(?: (?:يا|there|team))?$/;
const THANKS = /^(?:شكرا(?: لك| لكم| جزيلا)?|مشكور(?:ين)?|يعطيك العافيه|جزاك الله خير|تسلم|thanks?(?: you)?(?: so much| a lot)?|thx|appreciate it|ok thanks)$/;
/** نية طلب مشروع: فعل رغبة مع ما يُطلب بناؤه. */
const LEAD_VERB = /(?:^| )(?:اريد|ابغي|ابغا|ابي|ابا|احتاج|نحتاج|نبغي|نبي|نريد|عايز|بدي|ودي|اطلب|نطلب|i want|i need|we need|we want|looking for|i'd like|i would like|can you build|could you build|can you make|could you make|do you make|build me|make me|im looking for)(?: |$)/;
const LEAD_OBJECT = /(?:موقع|تطبيق|متجر|نظام|منصه|لوحه|هويه|شعار|تصميم|بوت|مساعد|حمله|اداره|تشغيل|website|site|app|store|shop|system|platform|dashboard|logo|brand|design|chatbot|campaign|marketing)/;
const FOLLOW_UP = /^(?:و|طيب|طب|ok|and|what about|how about)|(?:^| )(?:هذا|هذه|ذلك|ذا|فيه|عليه|لها|له|it|that|this|them)(?: |$)/;
const EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi;
const PHONE = /(?:\+?\d[\d\s().-]{6,18}\d)/g;

/** بريد أو رقم شاركه العميل في رسالته (يُرفق بالمتابعة فقط). */
export function extractContacts(text: string): {emails: string[]; phones: string[]} {
  const digits = text.replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660));
  const emails = [...new Set(digits.match(EMAIL) ?? [])].slice(0, 3);
  const phones = [...new Set((digits.replace(EMAIL, ' ').match(PHONE) ?? []).filter(value => { const count = value.replace(/\D/g, '').length; return count >= 7 && count <= 15; }).map(value => value.trim()))].slice(0, 3);
  return {emails, phones};
}

export function isLeadMessage(text: string): boolean {
  const normalized = normalizeText(text);
  return LEAD_VERB.test(normalized) && LEAD_OBJECT.test(normalized) || /طلب مشروع|عرض سعر لمشروع|project request|start a project with you/.test(normalized);
}

/** الخدمة التي يذكرها النص بكلماتها المفتاحية (للسياق ولطلبات المشاريع). */
export function detectTopic(kb: KnowledgeBase, text: string, lang: Lang): string | undefined {
  const normalized = ' ' + normalizeText(text) + ' ';
  const words = new Set(tokenize(text));
  let best: {id: string; score: number} | undefined;
  for (const topic of kb.topics) {
    let score = 0;
    for (const keyword of [...topic.keywords[lang], ...topic.keywords[lang === 'ar' ? 'en' : 'ar'], topic.name.ar, topic.name.en]) {
      const phrase = normalizeText(keyword);
      if (!phrase) continue;
      if (phrase.includes(' ') ? normalized.includes(' ' + phrase + ' ') : tokenize(phrase).every(word => words.has(word))) score += phrase.split(' ').length;
    }
    if (score && (!best || score > best.score)) best = {id: topic.id, score};
  }
  return best?.id;
}

function confident(hit: SearchHit | undefined, kb: KnowledgeBase): hit is SearchHit {
  if (!hit || hit.confidence < kb.settings.matching.minConfidence) return false;
  // كلمة شائعة واحدة لا تكفي، إلا إذا طابق السؤال صياغة كاملة تقريبًا.
  return hit.matchedWeight >= kb.settings.matching.minMatchedWeight || hit.confidence >= 0.9;
}

function best(hits: SearchHit[]): SearchHit | undefined {
  // أعلى ثقة بين أول ثلاث نتائج إذا تفوقت بوضوح على الأولى.
  const [first, ...rest] = hits;
  return rest.slice(0, 2).reduce((winner, hit) => hit.confidence > winner.confidence + 0.1 ? hit : winner, first);
}

const GENERIC_CATEGORIES = new Set(['pricing', 'start', 'process', 'support']);

export function respond(assistant: Assistant, input: {message: string; pageLang: Lang; history?: HistoryItem[]}): AssistantReply {
  const {kb} = assistant;
  const message = input.message.trim();
  const lang: Lang = detectLanguage(message) ?? input.pageLang;
  const t = (value: {ar: string; en: string}) => value[lang];
  const history = (input.history ?? []).slice(-12);
  const topicLabel = (id: string | undefined) => {
    const topic = kb.topics.find(item => item.id === id);
    return topic ? {id: topic.id, label: topic.name[lang]} : null;
  };
  const lastTopic = [...history].reverse().find(item => item.topic)?.topic;
  const normalized = normalizeText(message);
  const base = {mode: 'local' as const, lang, whatsapp: null, lead: false};

  if (GREETING.test(normalized) || THANKS.test(normalized)) {
    return {...base, kind: 'smalltalk', answer: t(THANKS.test(normalized) ? kb.settings.messages.thanksReply : kb.settings.messages.greetingReply), links: [], topic: topicLabel(lastTopic), entryId: null, confidence: 1, suggestions: history.length ? [] : kb.settings.suggestions[lang].slice(0, 3)};
  }

  const index = assistant.indexes[lang];
  const lead = isLeadMessage(message);
  let hits = search(index, message);
  let hit = best(hits);
  let contextual = false;
  // سؤال متابعة قصير («وكم يستغرق؟»): نضيف سياق آخر سؤال للعميل أو موضوع المحادثة.
  if (!confident(hit, kb) && history.length) {
    const previous = [...history].reverse().find(item => item.role === 'user')?.text ?? '';
    // سؤال متابعة فعلًا: صيغة متابعة («وكم...»، «وهل...»)، أو سؤال قصير كل كلماته معروفة في القاعدة.
    // سؤال جديد بموضوع مختلف (كلمات لا تعرفها القاعدة) لا يُدمج مع سياق سابق.
    const terms = queryTerms(index, message);
    const followUp = FOLLOW_UP.test(normalized);
    // الكلمات المطابقة تقريبيًا (أخطاء إملائية) لا تكفي لاعتبار السؤال متابعة.
    const short = followUp || (tokenize(message).length <= 3 && terms.every(term => term.known && term.weight >= 1));
    if (short && (previous || lastTopic)) {
      const topicWords = lastTopic ? kb.topics.find(item => item.id === lastTopic)?.name[lang] ?? '' : '';
      const contextHits = search(index, `${message} ${topicWords} ${previous}`);
      const contextHit = best(contextHits);
      // المتابعة تقبل إجابات عامة (التكلفة، المدة، البدء، المراحل، الدعم)، أو أي إجابة إذا كانت الرسالة بصيغة متابعة صريحة.
      if (confident(contextHit, kb) && (followUp || GENERIC_CATEGORIES.has(contextHit.entry.category))) { hits = contextHits; hit = contextHit; contextual = true; }
    }
  }
  const detectedTopic = detectTopic(kb, message, lang);
  const bestConfidence = hit?.confidence ?? 0;

  if (confident(hit, kb)) {
    const entry: KnowledgeEntry = hit.entry;
    const topicId = entry.topic ?? detectedTopic ?? (contextual || GENERIC_CATEGORIES.has(entry.category) ? lastTopic : undefined);
    let answer = entry.answer;
    // إجابة عامة (التكلفة، البدء، المراحل) ضمن حديث عن خدمة: نذكر الخدمة حتى يعرف العميل أننا تذكرنا السياق.
    if (!entry.topic && topicId && GENERIC_CATEGORIES.has(entry.category)) {
      const label = topicLabel(topicId)?.label;
      if (label) answer = formatMessage(t(kb.settings.messages.contextPrefix), {topic: label}) + ' ' + answer;
    }
    const links = [...entry.links];
    if (lead) {
      answer += '\n\n' + t(kb.settings.messages.leadNote);
      const builder = '/project-builder' + (topicId ? '?service=' + topicId : '');
      if (!links.some(link => link.href.startsWith('/project-builder'))) links.unshift({label: kb.settings.templates.labels[lang].startProject, href: builder});
    }
    const suggestions = hits.filter(other => other.entry.id !== entry.id && other.confidence >= kb.settings.matching.minConfidence - 0.15 && Math.abs(other.confidence - hit.confidence) <= kb.settings.matching.ambiguityMargin + 0.15)
      .map(other => other.entry.questions[0]).filter((question, position, list) => list.indexOf(question) === position).slice(0, 2);
    return {...base, kind: 'answer', answer, links: dedupe(links).slice(0, 4), topic: topicLabel(topicId), entryId: entry.id, confidence: round(hit.confidence), suggestions, lead};
  }

  // طلب مشروع لخدمة معروفة دون سؤال محدد: نعرض الخدمة ونوجّه إلى نموذج الطلب.
  if (lead && detectedTopic) {
    const entry = kb.entries[lang].find(item => item.id === 'service:' + detectedTopic);
    if (entry) return {...base, kind: 'answer', answer: entry.answer + '\n\n' + t(kb.settings.messages.leadNote), links: entry.links.slice(0, 4), topic: topicLabel(detectedTopic), entryId: entry.id, confidence: round(bestConfidence), suggestions: [], lead: true};
  }

  // رسالة تشارك بريدًا أو رقمًا دون سؤال واضح: نشكر العميل بدل «لم أجد إجابة» (المسار يضيف هل وصلت للفريق).
  const contacts = extractContacts(message);
  if (contacts.emails.length || contacts.phones.length) {
    return {...base, kind: 'smalltalk', answer: t(kb.settings.messages.contactReceived), links: [], topic: topicLabel(detectedTopic ?? lastTopic), entryId: CONTACT_SHARED, confidence: round(bestConfidence), suggestions: [], lead};
  }

  const question = message.slice(0, 500);
  return {
    ...base, kind: 'unknown', lead,
    answer: t(kb.settings.messages.unknown),
    links: [{label: kb.settings.templates.labels[lang].contact, href: '/contact'}],
    topic: topicLabel(detectedTopic ?? lastTopic), entryId: null, confidence: round(bestConfidence), suggestions: [],
    whatsapp: whatsappLink(kb.whatsappUrl, formatMessage(t(kb.settings.messages.whatsappPrefill), {question})) || null,
  };
}

function dedupe(links: KnowledgeLink[]): KnowledgeLink[] {
  return links.filter((link, position) => links.findIndex(other => other.href === link.href) === position);
}
/** يستبدل {name} بقيمته في نصوص الإعدادات. */
function formatMessage(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}
const round = (value: number) => Math.round(value * 100) / 100;
