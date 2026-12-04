// يبني قاعدة المعرفة النهائية من ملفات knowledge-base ومن محتوى الموقع الفعلي (الخدمات، الأسئلة الشائعة، الأعمال، التواصل).
// محتوى الموقع لا يُنسخ إلى ملفات المعرفة: يُقرأ هنا مباشرة، فيبقى الموقع والمساعد متطابقين دائمًا.
import {projectDemosEnabled} from '../../../config/demo-access';
import type {Lang} from '../../../lib/types';
import type {BilingualEntry, KnowledgeSettings, ParsedKnowledgeFiles} from './schema';
import type {SynonymGroup} from './text';

type Bi = {ar: string; en: string};
type BiList = {ar: string[]; en: string[]};
export type KnowledgeLink = {label: string; href: string};
export type KnowledgeEntry = {
  id: string;
  lang: Lang;
  source: 'faq' | 'site-faq' | 'company' | 'contact' | 'service' | 'project';
  category: string;
  /** السؤال الأساسي وصياغاته البديلة. */
  questions: string[];
  keywords: string[];
  answer: string;
  links: KnowledgeLink[];
  /** الخدمة التي تتحدث عنها الإجابة؛ تُحفظ كسياق للمحادثة. */
  topic?: string;
};
export type ServiceTopic = {id: string; name: Bi; keywords: BiList};

/** محتوى الموقع الذي تعتمد عليه قاعدة المعرفة (يمرَّر من الخادم، ومن الاختبارات ببيانات وهمية). */
export type SiteContent = {
  brand: string;
  companyName: string;
  contact: {email: string; phone: string; whatsappUrl: string};
  services: {id: string; slug: string; name: Bi; shortName: Bi; summary: Bi; audiences: BiList; capabilities: BiList; tech: string[]; deliverables: BiList; platforms?: {name: Bi}[]}[];
  support: {name: Bi; summary: Bi; features: BiList};
  platformDisclaimer: Bi;
  siteFaqs: {id: string; category: string; q: string; qEn: string; a: string; aEn: string}[];
  projects: {slug: string; name: Bi; summary: Bi; sector: Bi; status: string; service: string; hasDemo: boolean}[];
  sectors: {id: string; name: Bi}[];
  steps: string[][];
};

export type KnowledgeBase = {
  entries: Record<Lang, KnowledgeEntry[]>;
  settings: KnowledgeSettings;
  synonyms: SynonymGroup[];
  topics: ServiceTopic[];
  whatsappUrl: string;
};

const join = (lang: Lang, items: string[]) => items.join(lang === 'ar' ? '، ' : ', ');
const format = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);

/** رقم واتساب للعرض من رابط wa.me في config/contact.ts. */
export function whatsappDisplay(url: string): string {
  const digits = /wa\.me\/(\d{7,15})/.exec(url)?.[1];
  return digits ? '+' + digits : '';
}

/** رابط واتساب برسالة جاهزة مُرمّزة بأمان. يعيد نصًا فارغًا إذا لم يكن رقم واتساب صالحًا مضبوطًا. */
export function whatsappLink(url: string, message?: string): string {
  const digits = /^https:\/\/wa\.me\/(\d{7,15})(?:[/?#].*)?$/.exec(url.trim())?.[1];
  if (!digits) return '';
  return `https://wa.me/${digits}` + (message ? '?text=' + encodeURIComponent(message.slice(0, 1500)) : '');
}

function placeholders(site: SiteContent, lang: Lang, templates: KnowledgeSettings['templates']): Record<string, string> {
  const pick = (value: Bi) => value[lang];
  return {
    brand: site.brand,
    companyName: site.companyName,
    email: site.contact.email,
    phone: site.contact.phone,
    whatsappNumber: whatsappDisplay(site.contact.whatsappUrl) || site.contact.phone,
    servicesList: site.services.map(service => `• ${pick(service.name)}: ${pick(service.summary)}`).join('\n'),
    sectorsList: join(lang, site.sectors.map(sector => pick(sector.name))),
    processSteps: site.steps.map((step, index) => `${index + 1}. ${lang === 'ar' ? step[0] : step[1]} — ${lang === 'ar' ? step[2] : step[3]}`).join('\n'),
    projectsList: site.projects.map(project => format((projectDemosEnabled && project.hasDemo ? templates.projectListItemLive : templates.projectListItem)[lang], {name: pick(project.name), sector: pick(project.sector)})).join('\n'),
    platformsList: join(lang, site.services.flatMap(service => service.platforms ?? []).map(platform => pick(platform.name))),
    platformDisclaimer: pick(site.platformDisclaimer),
    supportFeatures: join(lang, site.support.features[lang]),
    techList: join(lang, [...new Set(site.services.flatMap(service => service.tech))].slice(0, 24)),
  };
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, name: string) => values[name] ?? match);
}

function resolveHref(href: string, site: SiteContent): string {
  if (href === '{{whatsapp}}') return whatsappLink(site.contact.whatsappUrl);
  if (href === '{{mailto}}') return site.contact.email ? 'mailto:' + site.contact.email : '';
  return href;
}

function fromBilingual(entry: BilingualEntry, lang: Lang, source: KnowledgeEntry['source'], site: SiteContent, values: Record<string, string>): KnowledgeEntry {
  return {
    id: entry.id, lang, source, category: entry.category,
    questions: [entry.question[lang], ...entry.variants[lang]],
    keywords: entry.keywords[lang],
    answer: fill(entry.answer[lang], values),
    links: entry.links.map(link => ({label: link.label[lang], href: resolveHref(link.href, site)})).filter(link => link.href),
    topic: entry.service,
  };
}

export function buildKnowledgeBase(files: ParsedKnowledgeFiles, site: SiteContent): KnowledgeBase {
  const entries: Record<Lang, KnowledgeEntry[]> = {ar: [], en: []};
  const topics: ServiceTopic[] = site.services.map(service => ({id: service.id, name: service.name, keywords: files.services.services[service.id]?.keywords ?? {ar: [], en: []}}));
  for (const lang of ['ar', 'en'] as const) {
    const templates = files.settings.templates;
    const values = placeholders(site, lang, templates);
    const list = entries[lang];
    const label = templates.labels[lang];
    // الخدمات: وصف وقدرات وما يُسلَّم من السجل الموحد، مع كلمات knowledge-base/services.json.
    for (const service of site.services) {
      const extra = files.services.services[service.id];
      const name = service.name[lang];
      list.push({
        id: 'service:' + service.id, lang, source: 'service', category: 'services', topic: service.id,
        questions: [...templates.serviceQuestions[lang].map(question => format(question, {name, shortName: service.shortName[lang]})), name, service.shortName[lang]],
        keywords: [...(extra?.keywords[lang] ?? []), ...service.audiences[lang]],
        answer: format(templates.serviceAnswer[lang], {summary: service.summary[lang], capabilities: join(lang, service.capabilities[lang]), deliverables: join(lang, service.deliverables[lang])}),
        links: [{label: name, href: '/services/' + service.slug}, {label: label.startProject, href: '/project-builder?service=' + service.id}],
      });
      for (const entry of extra?.entries ?? []) list.push({...fromBilingual(entry, lang, 'service', site, values), topic: entry.service ?? service.id});
    }
    list.push({
      id: 'service:support', lang, source: 'service', category: 'support',
      questions: [site.support.name[lang], templates.supportQuestion[lang]],
      keywords: [],
      answer: format(templates.supportAnswer[lang], {summary: site.support.summary[lang], features: join(lang, site.support.features[lang])}),
      links: [{label: label.support, href: '/legal/support'}],
    });
    for (const faq of site.siteFaqs) list.push({
      id: 'site-faq:' + faq.id, lang, source: 'site-faq', category: faq.category === 'support' ? 'support' : faq.id === 'cost' ? 'pricing' : faq.category,
      questions: [lang === 'ar' ? faq.q : faq.qEn], keywords: [], answer: lang === 'ar' ? faq.a : faq.aEn,
      links: [{label: label.faq, href: '/faq'}],
    });
    for (const project of site.projects) {
      const name = project.name[lang];
      const links: KnowledgeLink[] = projectDemosEnabled ? [{label: label.projectDetails, href: '/work/concepts/' + project.slug}] : [];
      if (projectDemosEnabled && project.hasDemo) links.push({label: format(label.tryProject, {name}), href: '/demos/' + project.slug});
      links.push({label: label.requestSimilar, href: `/project-builder?reference=${project.slug}&service=${project.service}`});
      list.push({
        id: 'project:' + project.slug, lang, source: 'project', category: 'projects', topic: project.service,
        questions: [name, ...templates.projectQuestions[lang].map(question => format(question, {name, sector: project.sector[lang]}))],
        keywords: [project.name.ar, project.name.en, project.sector[lang], ...(files.projects.projects[project.slug]?.keywords[lang] ?? [])],
        answer: !projectDemosEnabled && project.hasDemo ? project.summary[lang] : format((project.hasDemo ? templates.projectAnswerLive : templates.projectAnswerPlanned)[lang], {summary: project.summary[lang]}),
        links,
      });
    }
    for (const entry of files.company.entries) list.push(fromBilingual(entry, lang, 'company', site, values));
    for (const entry of files.contact.entries) list.push(fromBilingual(entry, lang, 'contact', site, values));
    const faqFile = lang === 'ar' ? files.faqAr : files.faqEn;
    for (const entry of faqFile.entries) {
      if ('extends' in entry) continue;
      list.push({
        id: entry.id, lang, source: 'faq', category: entry.category, topic: entry.service,
        questions: [entry.question, ...entry.variants], keywords: entry.keywords, answer: fill(entry.answer, values),
        links: entry.links.map(link => ({label: link.label, href: resolveHref(link.href, site)})).filter(link => link.href),
      });
    }
    // الإضافات: صياغات وكلمات وروابط تُلحق بإجابة موجودة.
    for (const entry of faqFile.entries) {
      if (!('extends' in entry)) continue;
      const [kind, target] = entry.extends.split(':');
      const targetId = kind === 'faq' || kind === 'company' || kind === 'contact' ? target : kind + ':' + target;
      const found = list.find(item => item.id === targetId);
      if (!found) continue;
      found.questions.push(...entry.variants);
      found.keywords.push(...entry.keywords);
      for (const link of entry.links) if (!found.links.some(item => item.href === link.href) && found.links.length < 4) found.links.push({label: link.label, href: resolveHref(link.href, site)});
    }
  }
  return {entries, settings: files.settings, synonyms: files.synonyms.groups, topics, whatsappUrl: site.contact.whatsappUrl};
}
