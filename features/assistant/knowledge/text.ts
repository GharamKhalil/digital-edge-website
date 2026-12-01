// تحليل النص للبحث في قاعدة المعرفة: توحيد الكتابة العربية، تجذيع خفيف للعربية والإنجليزية، حذف كلمات الربط، والمرادفات.
// الهدف أن تتطابق صياغات مختلفة للسؤال نفسه («كم السعر؟»، «بكم الموقع»، «how much») دون نموذج ذكاء اصطناعي.

const ARABIC_LETTER = /[؀-ۿ]/;
const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭ]/g;

/** توحيد الحروف المتشابهة وإزالة التشكيل والتطويل وعلامات الترقيم، وتحويل الأرقام العربية إلى لاتينية. */
export function normalizeText(value: string): string {
  return value.normalize('NFKC').toLowerCase()
    .replace(DIACRITICS, '').replace(/ـ/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06F0))
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// كلمات الربط وأدوات السؤال لا تحدد موضوع السؤال (المعنى يأتي من الكلمات الأخرى والمرادفات).
const STOPWORDS = new Set((
  'من في على الي عن مع هل ما ماذا لماذا كيف كم متى اين وين هو هي هم هذا هذه ذلك تلك هاذا انا انت انتم انتي نحن احنا لي لك لكم لنا ' +
  'عندكم لديكم عندك لديك عندي لدي يا او ام ثم ان اذا لو كان يكون تكون التي الذي الذين اللي شي شيء ايش وش ليش اي اذن بعض كل ' +
  'ممكن يمكن هناك فيه فيها به بها له لها منكم معكم عليكم الا غير قد لقد لم لن لا نعم ايضا كذلك جدا بس فقط طيب اريد ابغي ابغى ابي ' +
  'احتاج نحتاج ابا عايز بدي اقدر نقدر تقدرون تقدر تقدمون تقدم تعملون تسوون تسوي تشتغلون عن بالضبط بالتحديد تحديدا سمحت لوسمحت رجاء اخبرني حدثني قولي العميل عميل الزبون ودي اعرف نعرف ابغا ' +
  'the a an is are am be been do does did you your yours i me my we our us they them it its this that these those of to for in on at by ' +
  'with and or but if so as from about into can could would should will shall may might please hi hey want need like have has had ' +
  'what how which who whom when where why there here any some all also just only very really get got make exactly kindly tell show explain customer client'
).split(' ').map(word => normalizeText(word)).filter(Boolean));

const AR_PREFIXES = ['وبال', 'وال', 'بال', 'كال', 'فال', 'لل', 'ال'];
const AR_SUFFIXES = ['تها', 'ات', 'ون', 'ين', 'ان', 'يه', 'ها', 'هم', 'كم', 'نا', 'ني', 'ه', 'ي', 'ك'];
const PRONOUNS = new Set(['ها', 'هم', 'كم', 'نا', 'ني', 'ه', 'ي', 'ك']);

/** تجذيع عربي خفيف: يزيل «ال» وحروف العطف والضمائر وعلامات الجمع، ويبقي جذرًا من ثلاثة أحرف على الأقل. */
export function stemArabic(word: string): string {
  let stem = word;
  for (const prefix of AR_PREFIXES) {
    if (stem.startsWith(prefix) && stem.length - prefix.length >= 2) { stem = stem.slice(prefix.length); break; }
  }
  if (stem.length >= 5 && (stem[0] === 'و' || stem[0] === 'ف')) stem = stem.slice(1);
  // حروف الجر المتصلة (لـ، بـ، كـ) في الكلمات الطويلة، وحرف المضارع قبل «ت» أو «ست» (يتواصل ← تواصل، يستغرق ← ستغرق).
  if (stem.length >= 6 && (stem[0] === 'ل' || stem[0] === 'ب' || stem[0] === 'ك')) stem = stem.slice(1);
  if (stem.length >= 5 && /^[يتن]ت/.test(stem)) stem = stem.slice(1);
  else if (stem.length >= 6 && /^[يتنا]ست/.test(stem)) stem = stem.slice(1);
  for (let pass = 0; pass < 2; pass++) {
    const suffix = AR_SUFFIXES.find(ending => stem.endsWith(ending) && stem.length - ending.length >= 3);
    if (!suffix) break;
    stem = stem.slice(0, -suffix.length);
    // التاء المربوطة تصير تاء مفتوحة قبل الضمير (شركتكم ← شركت ← شرك)، فنوحدها مع «الشركة».
    if (PRONOUNS.has(suffix) && stem.endsWith('ت') && stem.length >= 4) { stem = stem.slice(0, -1); break; }
  }
  return stem;
}

/** تجذيع إنجليزي خفيف (الجمع وصيغ ing/ed). */
export function stemEnglish(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return word.slice(0, -3) + 'y';
  if (word.endsWith('sses')) return word.slice(0, -2);
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us') && !word.endsWith('is')) return word.slice(0, -1);
  return word;
}

export function stem(word: string): string {
  return ARABIC_LETTER.test(word) ? stemArabic(word) : stemEnglish(word);
}

/** كلمات النص بعد التوحيد، مع فصل «و/ف» الملتصقة بأدوات السؤال (وكم ← كم، فهل ← هل). */
export function words(value: string): string[] {
  return normalizeText(value).split(' ').filter(Boolean).map(word => (word[0] === 'و' || word[0] === 'ف') && STOPWORDS.has(word.slice(1)) ? word.slice(1) : word);
}

/** كلمات السؤال بعد التوحيد والتجذيع، دون كلمات الربط. */
export function tokenize(value: string): string[] {
  return words(value).filter(word => !STOPWORDS.has(word)).map(stem).filter(word => word.length >= 2 || /\d/.test(word));
}

export function isArabicText(value: string): boolean {
  return ARABIC_LETTER.test(value);
}

/** لغة نص العميل: أي حرف عربي يعني العربية؛ وإلا فالإنجليزية إذا وُجدت حروف لاتينية. */
export function detectLanguage(value: string): 'ar' | 'en' | null {
  if (ARABIC_LETTER.test(value)) return 'ar';
  return /[a-z]/i.test(value) ? 'en' : null;
}

export type SynonymGroup = {id: string; terms: string[]};

/** يحوّل مجموعات المرادفات إلى «مفاهيم» (#price، #store...) تُضاف إلى كلمات السؤال والإجابات. */
export class ConceptMatcher {
  private phrases: {text: string; stems: string; concept: string}[] = [];
  private words = new Map<string, Set<string>>();
  constructor(groups: SynonymGroup[]) {
    for (const group of groups) {
      const concept = '#' + group.id;
      for (const term of group.terms) {
        const normalized = normalizeText(term);
        if (!normalized) continue;
        if (normalized.includes(' ')) this.phrases.push({text: ' ' + normalized + ' ', stems: ' ' + normalized.split(' ').map(stem).join(' ') + ' ', concept});
        else {
          const key = stem(normalized);
          if (!this.words.has(key)) this.words.set(key, new Set());
          this.words.get(key)!.add(concept);
        }
      }
    }
  }
  /** المفاهيم الموجودة في النص (من العبارات والكلمات المفردة، بما فيها كلمات الربط مثل «how much»). */
  concepts(value: string): string[] {
    const list = words(value);
    const padded = ' ' + list.join(' ') + ' ';
    const stemmed = ' ' + list.map(stem).join(' ') + ' ';
    const found = new Set<string>();
    // العبارات تُطابق نصًا أو بعد التجذيع («التجارة الإلكترونية» = «تجارة إلكترونية»).
    for (const phrase of this.phrases) if (padded.includes(phrase.text) || stemmed.includes(phrase.stems)) found.add(phrase.concept);
    for (const word of list) {
      if (!word) continue;
      for (const concept of this.words.get(stem(word)) ?? []) found.add(concept);
      for (const concept of this.words.get(word) ?? []) found.add(concept);
    }
    return [...found];
  }
}

/** تشابه كلمتين بالحروف الثنائية (Dice)؛ يلتقط الأخطاء الإملائية البسيطة مثل «تطبيقق» أو «webiste». */
export function similarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const pairs = (word: string) => { const list = new Map<string, number>(); for (let i = 0; i < word.length - 1; i++) { const pair = word.slice(i, i + 2); list.set(pair, (list.get(pair) ?? 0) + 1); } return list; };
  const left = pairs(a), right = pairs(b);
  let shared = 0;
  for (const [pair, count] of left) shared += Math.min(count, right.get(pair) ?? 0);
  return (2 * shared) / (a.length - 1 + b.length - 1);
}
