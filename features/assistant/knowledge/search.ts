// البحث عن أقرب إجابة: يقارن كلمات السؤال ومفاهيمه بكل إجابة (الأسئلة وصياغاتها، الكلمات المفتاحية، نص الإجابة)
// بطريقة BM25، ويحسب «الثقة» من نسبة الكلمات المهمة التي وجدها. الكلمة غير المعروفة تُقارن بأقرب كلمة مكتوبة (أخطاء إملائية).
import type {KnowledgeEntry} from './build';
import {ConceptMatcher, normalizeText, similarity, tokenize, type SynonymGroup} from './text';

type FieldIndex = {terms: Map<string, number>; length: number};
type IndexedEntry = {entry: KnowledgeEntry; question: FieldIndex; keywords: FieldIndex; answer: FieldIndex; phrasings: Set<string>[]; normalizedQuestions: string[]};
export type SearchIndex = {entries: IndexedEntry[]; df: Map<string, number>; vocabulary: string[]; average: {question: number; keywords: number; answer: number}; concepts: ConceptMatcher};
export type SearchHit = {entry: KnowledgeEntry; score: number; confidence: number; matchedWeight: number};

const FIELD_WEIGHT = {question: 3, keywords: 2.2, answer: 0.5};
const CONCEPT_WEIGHT = 1.25;
const FUZZY_WEIGHT = 0.75;
/** كلمة لا تذكرها القاعدة إطلاقًا ترجّح أن السؤال خارج نطاقها، فوزنها أعلى في حساب الثقة. */
const UNKNOWN_WEIGHT = 1.4;

export function analyze(text: string, concepts: ConceptMatcher): string[] {
  return [...tokenize(text), ...concepts.concepts(text)];
}

function field(terms: string[]): FieldIndex {
  const map = new Map<string, number>();
  for (const term of terms) map.set(term, (map.get(term) ?? 0) + 1);
  return {terms: map, length: terms.length};
}

export function buildIndex(entries: KnowledgeEntry[], synonyms: SynonymGroup[]): SearchIndex {
  const concepts = new ConceptMatcher(synonyms);
  const df = new Map<string, number>();
  const indexed = entries.map(entry => {
    const phrasings = entry.questions.map(question => new Set(analyze(question, concepts)));
    const question = field(phrasings.flatMap(set => [...set]));
    const keywords = field(entry.keywords.flatMap(keyword => analyze(keyword, concepts)));
    const answer = field(analyze(entry.answer, concepts));
    for (const term of new Set([...question.terms.keys(), ...keywords.terms.keys(), ...answer.terms.keys()])) df.set(term, (df.get(term) ?? 0) + 1);
    return {entry, question, keywords, answer, phrasings, normalizedQuestions: entry.questions.map(normalizeText)};
  });
  const average = (key: 'question' | 'keywords' | 'answer') => Math.max(1, indexed.reduce((sum, item) => sum + item[key].length, 0) / Math.max(1, indexed.length));
  return {entries: indexed, df, vocabulary: [...df.keys()].filter(term => !term.startsWith('#')), average: {question: average('question'), keywords: average('keywords'), answer: average('answer')}, concepts};
}

function idf(index: SearchIndex, term: string): number {
  const n = index.entries.length;
  const df = index.df.get(term) ?? 0;
  return Math.log(1 + (n - df + 0.5) / (df + 0.5));
}

function bm25(fieldIndex: FieldIndex, term: string, average: number): number {
  const tf = fieldIndex.terms.get(term) ?? 0;
  if (!tf) return 0;
  const k1 = 1.2, b = 0.6;
  return (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * fieldIndex.length / average));
}

/** كلمات السؤال بأوزانها؛ الكلمة غير الموجودة في القاعدة تُستبدل بأقرب كلمة إذا كان التشابه كافيًا. */
export function queryTerms(index: SearchIndex, text: string): {term: string; weight: number; known: boolean}[] {
  const terms = new Map<string, {term: string; weight: number; known: boolean}>();
  for (const term of analyze(text, index.concepts)) {
    if (terms.has(term)) continue;
    if (term.startsWith('#')) { terms.set(term, {term, weight: CONCEPT_WEIGHT, known: index.df.has(term)}); continue; }
    if (index.df.has(term)) { terms.set(term, {term, weight: 1, known: true}); continue; }
    let best = '', bestScore = 0;
    if (term.length >= 4) for (const candidate of index.vocabulary) {
      if (Math.abs(candidate.length - term.length) > 2) continue;
      const score = similarity(term, candidate);
      if (score > bestScore) { best = candidate; bestScore = score; }
    }
    if (bestScore >= 0.72 && !terms.has(best)) terms.set(best, {term: best, weight: FUZZY_WEIGHT * bestScore, known: true});
    else terms.set(term, {term, weight: UNKNOWN_WEIGHT, known: false});
  }
  return [...terms.values()];
}

export function search(index: SearchIndex, text: string, limit = 5): SearchHit[] {
  // صياغة مطابقة حرفيًا (بعد التوحيد) لسؤال في القاعدة: ثقة كاملة، حتى لو كانت كلماتها كلها أدوات ربط («من أنتم؟»).
  const exact = normalizeText(text);
  const exactHits = exact ? index.entries.filter(item => item.normalizedQuestions.includes(exact)) : [];
  if (exactHits.length) return exactHits.slice(0, limit).map(item => ({entry: item.entry, score: 100, confidence: 1, matchedWeight: 99}));
  const terms = queryTerms(index, text);
  const maxIdf = Math.log(1 + (index.entries.length + 0.5) / 0.5);
  const termIdf = new Map(terms.map(item => [item.term, item.known ? idf(index, item.term) : maxIdf]));
  // وزن السؤال الكلي: الكلمات غير المعروفة تخفض الثقة (سؤال عن موضوع ليس في القاعدة).
  const total = terms.reduce((sum, item) => sum + item.weight * termIdf.get(item.term)!, 0);
  if (!total) return [];
  const hits: SearchHit[] = [];
  for (const item of index.entries) {
    let score = 0, matched = 0, answerOnly = 0;
    for (const {term, weight} of terms) {
      const w = weight * termIdf.get(term)!;
      const q = bm25(item.question, term, index.average.question), k = bm25(item.keywords, term, index.average.keywords), a = bm25(item.answer, term, index.average.answer);
      score += w * (q * FIELD_WEIGHT.question + k * FIELD_WEIGHT.keywords + a * FIELD_WEIGHT.answer);
      if (q || k) matched += w;
      else if (a) answerOnly += w;
    }
    if (!score) continue;
    // أقرب صياغة منفردة: سؤال يطابق صياغة كاملة يتقدم على سؤال يلتقط كلمات متفرقة.
    let phrasing = 0;
    for (const set of item.phrasings) {
      let covered = 0, size = 0;
      for (const term of set) size += termIdf.get(term) !== undefined ? 0 : idf(index, term) * 0.15;
      for (const {term, weight} of terms) if (set.has(term)) covered += weight * termIdf.get(term)!;
      phrasing = Math.max(phrasing, covered / (total + size));
    }
    const coverage = (matched + 0.35 * answerOnly) / total;
    const confidence = Math.min(1, 0.6 * coverage + 0.4 * phrasing);
    hits.push({entry: item.entry, score: score + confidence * 4, confidence, matchedWeight: matched});
  }
  return hits.sort((a, b) => b.score - a.score || b.confidence - a.confidence).slice(0, limit);
}
