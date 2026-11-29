// features/admin/ProjectEditor.tsx — محرر المشروع. المسودة تحتاج اسمًا ورابطًا فقط؛ شروط النشر في lib/project-schema.ts.
'use client';
import { ArrowDown, ArrowUp, Eye, RotateCcw, Save } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useSite } from '../../components/site';
import { services } from '../../content/access';
import { sectorCatalog } from '../../content/catalog/sectors';
import { MAX_GALLERY, publishProblems } from '../../lib/project-schema';
import type { Project } from '../../lib/types';
import { demoMeta } from '../demos/demoMeta';

const MAX_IMAGE_BYTES = 5_000_000;

const empty: Project = { id: '', slug: '', title: '', titleEn: '', description: '', descriptionEn: '', category: 'websites', kind: 'client', cover: '', gallery: [], published: false, featured: false, demo: '', url: '', challenge: '', scope: '' };

/** رفع مع نسبة تقدم حقيقية؛ fetch لا يوفرها. */
function sendImage(file: File, onProgress: (percent: number) => void): Promise<{ url?: string; error?: string }> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const body = new FormData();
    body.append('file', file);
    request.open('POST', '/api/media');
    request.responseType = 'json';
    request.upload.onprogress = event => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)); };
    request.onload = () => request.status === 200 ? resolve(request.response ?? {}) : resolve({ error: (request.response as { error?: string } | null)?.error });
    request.onerror = () => reject(new Error('network'));
    request.send(body);
  });
}

export function ProjectEditor({ initial }: {
  initial?: Project;
}) {
  const { t, href } = useSite();
  const [p, setP] = useState<Project>(initial || empty);
  const [saved, setSaved] = useState<Project | undefined>(initial);
  const [technologies, setTechnologies] = useState((initial?.technologies || []).join('، '));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [failed, setFailed] = useState<{ file: File; gallery: boolean } | null>(null);
  const update = (key: keyof Project, value: unknown) => { setP(x => ({ ...x, [key]: value })); setSuccess(false); };
  const problems = publishProblems(p);
  const gallery = p.gallery || [];
  const captions = gallery.map((_, index) => p.galleryCaptions?.[index] || { ar: '', en: '' });

  async function upload(file: File | undefined, toGallery = false) {
    if (!file) return;
    setMessage('');
    setFailed(null);
    if (file.size > MAX_IMAGE_BYTES) {
      setSuccess(false);
      setMessage(t('الصورة أكبر من ٥ ميجابايت.', 'The image is larger than 5 MB.'));
      return;
    }
    setBusy(true);
    setProgress(0);
    try {
      const result = await sendImage(file, setProgress);
      if (!result.url) throw new Error(result.error || t('تعذر رفع الصورة.', 'Could not upload the image.'));
      const url = result.url;
      if (!toGallery) update('cover', url);
      else setP(current => {
        const list = current.gallery || [];
        // الملف نفسه يأخذ الرابط نفسه، فلا يتكرر في المعرض.
        if (list.includes(url) || list.length >= MAX_GALLERY) return current;
        return { ...current, gallery: [...list, url], galleryCaptions: [...list.map((_, i) => current.galleryCaptions?.[i] || { ar: '', en: '' }), { ar: '', en: '' }] };
      });
      setSuccess(false);
    } catch (error) {
      setSuccess(false);
      setFailed({ file, gallery: toGallery });
      setMessage(error instanceof Error && error.message !== 'network' ? error.message : t('انقطع الاتصال أثناء الرفع.', 'The connection dropped during upload.'));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  function arrange(order: number[]) {
    setP(x => ({ ...x, gallery: order.map(i => gallery[i]), galleryCaptions: order.map(i => captions[i]) }));
    setSuccess(false);
  }
  function move(index: number, offset: number) {
    const order = gallery.map((_, i) => i);
    [order[index], order[index + offset]] = [order[index + offset], order[index]];
    arrange(order);
  }
  function caption(index: number, lang: 'ar' | 'en', value: string) {
    update('galleryCaptions', captions.map((item, i) => i === index ? { ...item, [lang]: value } : item));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (p.archived && !saved?.archived && !window.confirm(t('أرشفة المشروع تخفيه عن الزوار، ويمكن استعادته لاحقًا. هل تريد المتابعة؟', 'Archiving hides this project from visitors; you can restore it later. Continue?'))) return;
    setBusy(true);
    setMessage('');
    try {
      const body = { ...p, id: p.id || undefined, technologies: technologies.split(/[,،]/).map(item => item.trim()).filter(Boolean) };
      const response = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await response.json() as Project & { error?: string };
      if (!response.ok || !data.id || data.slug !== p.slug) throw new Error(data.error || t('تعذر تأكيد حفظ المشروع.', 'Could not confirm the project was saved.'));
      setP(data);
      setSaved(data);
      setSuccess(true);
      setMessage(t('حُفظ المشروع بنجاح.', 'Project saved.'));
    } catch (error) {
      setSuccess(false);
      setMessage(error instanceof Error ? error.message : t('تعذر الحفظ.', 'Save failed'));
    } finally {
      setBusy(false);
    }
  }

  const field = (key: keyof Project, ar: string, en: string, options: { max: number; area?: boolean; dir?: 'ltr' | 'rtl' }) => <label>
    {t(ar, en)}
    {options.area
      ? <textarea dir={options.dir} maxLength={options.max} value={(p[key] as string) || ''} onChange={e => update(key, e.target.value)} />
      : <input dir={options.dir} maxLength={options.max} value={(p[key] as string) || ''} onChange={e => update(key, e.target.value)} />}
  </label>;

  return <form className="project-editor" onSubmit={save}>
    <div className="editor-main">
      <div className="form-grid">
        <label>
          {t('الاسم بالعربية', 'Arabic title')}
          <input required minLength={2} maxLength={180} value={p.title} onChange={e => update('title', e.target.value)} />
        </label>
        {field('titleEn', 'الاسم بالإنجليزية', 'English title', { max: 180, dir: 'ltr' })}
      </div>
      <label>
        {t('الرابط المختصر — حروف إنجليزية وشرطات', 'URL slug — lowercase letters and hyphens')}
        <input required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} dir="ltr" value={p.slug} onChange={e => update('slug', e.target.value)} />
      </label>
      {saved?.everPublished && saved.slug !== p.slug && <small className="editor-hint">{t('سيُحوَّل الرابط السابق تلقائيًا إلى الرابط الجديد بعد الحفظ.', 'The previous link will redirect to the new one after saving.')}</small>}
      {field('description', 'وصف عربي', 'Arabic description', { max: 1000, area: true })}
      {field('descriptionEn', 'وصف إنجليزي', 'English description', { max: 1000, area: true, dir: 'ltr' })}

      <fieldset>
        <legend>{t('دراسة الحالة — الأقسام الفارغة لا تظهر', 'Case study — empty sections stay hidden')}</legend>
        <div className="form-grid">
          {field('challenge', 'الفكرة والاحتياج', 'Idea and challenge', { max: 5000, area: true })}
          {field('challengeEn', 'الاحتياج بالإنجليزية', 'Challenge in English', { max: 5000, area: true, dir: 'ltr' })}
          {field('solution', 'الحل', 'Solution', { max: 5000, area: true })}
          {field('solutionEn', 'الحل بالإنجليزية', 'Solution in English', { max: 5000, area: true, dir: 'ltr' })}
          {field('scope', 'نطاق عمل الفريق', 'Team contribution', { max: 5000, area: true })}
          {field('scopeEn', 'نطاق العمل بالإنجليزية', 'Contribution in English', { max: 5000, area: true, dir: 'ltr' })}
          {field('results', 'نتائج موثقة فقط', 'Documented results only', { max: 5000, area: true })}
          {field('resultsEn', 'النتائج بالإنجليزية', 'Results in English', { max: 5000, area: true, dir: 'ltr' })}
        </div>
        <label>
          {t('التقنيات المستخدمة فعلًا — تفصل بينها فاصلة', 'Technologies actually used — comma separated')}
          <input value={technologies} maxLength={600} onChange={e => { setTechnologies(e.target.value); setSuccess(false); }} />
        </label>
      </fieldset>

      <fieldset>
        <legend>{t('الروابط والتجربة', 'Links and demo')}</legend>
        <label>
          {t('رابط الموقع الخارجي — HTTPS', 'External website — HTTPS')}
          <input type="url" dir="ltr" value={p.url || ''} onChange={e => update('url', e.target.value)} placeholder="https://" />
        </label>
        <label>
          {t('رابط تجربة خارجية — اختياري', 'External demo URL — optional')}
          <input type="url" dir="ltr" value={p.demoUrl || ''} onChange={e => update('demoUrl', e.target.value)} placeholder="https://" />
        </label>
        <label>
          {t('رابط فيديو الاستخدام — اختياري', 'Walkthrough video URL — optional')}
          <input type="url" dir="ltr" value={p.videoUrl || ''} onChange={e => update('videoUrl', e.target.value)} placeholder="https://" />
        </label>
        <label>
          {t('تجربة داخلية مرتبطة — اختياري', 'Linked internal demo — optional')}
          <select value={p.demo || ''} onChange={e => update('demo', e.target.value)}>
            <option value="">{t('بدون', 'None')}</option>
            {Object.entries(demoMeta).map(([id, d]) => <option value={id} key={id}>{t(d.ar, d.en)}</option>)}
          </select>
        </label>
      </fieldset>

      <label>
        {t('معرض الصور — حتى ١٢ صورة', 'Gallery — up to 12 images')}
        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy || gallery.length >= MAX_GALLERY} onChange={e => { upload(e.target.files?.[0], true); e.target.value = ''; }} />
      </label>
      <div className="editor-gallery">
        {gallery.map((url, i) => <div key={url + i}>
          <img src={url} alt={captions[i].ar || t('صورة من المعرض', 'Gallery image') + ' ' + (i + 1)} />
          <input aria-label={t('تعليق الصورة بالعربية ', 'Caption in Arabic ') + (i + 1)} placeholder={t('تعليق بالعربية', 'Caption (Arabic)')} maxLength={200} value={captions[i].ar} onChange={e => caption(i, 'ar', e.target.value)} />
          <input dir="ltr" aria-label={t('تعليق الصورة بالإنجليزية ', 'Caption in English ') + (i + 1)} placeholder={t('تعليق بالإنجليزية', 'Caption (English)')} maxLength={200} value={captions[i].en} onChange={e => caption(i, 'en', e.target.value)} />
          <div className="editor-image-actions">
            <button type="button" className="small-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label={t('تقديم الصورة ', 'Move image earlier ') + (i + 1)}><ArrowUp size={14} /></button>
            <button type="button" className="small-btn" disabled={i === gallery.length - 1} onClick={() => move(i, 1)} aria-label={t('تأخير الصورة ', 'Move image later ') + (i + 1)}><ArrowDown size={14} /></button>
            <button type="button" className="small-btn" onClick={() => arrange(gallery.map((_, n) => n).filter(n => n !== i))}>{t('إزالة من المعرض', 'Remove from gallery')}</button>
          </div>
        </div>)}
      </div>
    </div>
    <aside className="editor-aside">
      <label>
        {t('نوع العمل', 'Work type')}
        <select value={p.kind} onChange={e => update('kind', e.target.value)}>
          <option value="client">{t('مشروع عميل', 'Client project')}</option>
          <option value="team">{t('من أعمال الفريق', 'Team work')}</option>
          <option value="demo">{t('نموذج تطبيقي', 'Concept demo')}</option>
        </select>
      </label>
      <label>
        {t('الخدمة المرتبطة', 'Related service')}
        <select value={p.category} onChange={e => update('category', e.target.value)}>
          {services.map(s => <option value={s.slug} key={s.slug}>{t(s.ar, s.en)}</option>)}
        </select>
      </label>
      <label>
        {t('القطاع — اختياري', 'Sector — optional')}
        <select value={p.sector || ''} onChange={e => update('sector', e.target.value)}>
          <option value="">{t('بدون', 'None')}</option>
          {sectorCatalog.map(sector => <option value={sector.id} key={sector.id}>{t(sector.name.ar, sector.name.en)}</option>)}
        </select>
      </label>
      <label>
        {t('صورة الغلاف', 'Cover image')}
        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e => { upload(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <small>PNG / JPG / WEBP · 5 MB</small>
      {progress !== null && <div className="editor-progress"><progress max={100} value={progress} aria-label={t('تقدم الرفع', 'Upload progress')} /><span>{progress}%</span></div>}
      {failed && <button type="button" className="small-btn" disabled={busy} onClick={() => upload(failed.file, failed.gallery)}><RotateCcw size={14} />{t('إعادة محاولة الرفع', 'Retry upload')}</button>}
      {p.cover && <img className="editor-cover" src={p.cover} alt={p.coverAlt || t('معاينة الغلاف', 'Cover preview')} />}
      <label>
        {t('أو مسار صورة موجودة', 'Or an existing image path')}
        <input dir="ltr" value={p.cover} onChange={e => update('cover', e.target.value)} placeholder="/assets/web.webp" />
      </label>
      {field('coverAlt', 'النص البديل للغلاف بالعربية', 'Alt text for the cover (Arabic)', { max: 200 })}
      {field('coverAltEn', 'النص البديل للغلاف بالإنجليزية', 'Alt text for the cover (English)', { max: 200, dir: 'ltr' })}
      <label>
        {t('ترتيب الظهور — الأصغر أولًا', 'Display order — lower first')}
        <input type="number" min="0" max="10000" value={p.order ?? 100} onChange={e => update('order', Number(e.target.value))} />
      </label>
      <details>
        <summary>{t('وصف محركات البحث — اختياري', 'Search engine text — optional')}</summary>
        {field('seoDescription', 'وصف البحث بالعربية', 'Search text (Arabic)', { max: 180, area: true })}
        {field('seoDescriptionEn', 'وصف البحث بالإنجليزية', 'Search text (English)', { max: 180, area: true, dir: 'ltr' })}
      </details>
      <label className="check-label">
        <input type="checkbox" checked={p.published} onChange={e => update('published', e.target.checked)} />
        {t('منشور للزوار', 'Published')}
      </label>
      <label className="check-label">
        <input type="checkbox" checked={!!p.featured} onChange={e => update('featured', e.target.checked)} />
        {t('مميز في الرئيسية', 'Featured on home')}
      </label>
      <label className="check-label">
        <input type="checkbox" checked={!!p.archived} onChange={e => update('archived', e.target.checked)} />
        {t('مؤرشف — يمكن استعادته', 'Archived — reversible')}
      </label>
      {problems.length > 0 && <div className="editor-checklist" role="note">
        <strong>{t('مطلوب قبل النشر', 'Needed before publishing')}</strong>
        <ul>{problems.map(problem => <li key={problem.field}>{t(problem.ar, problem.en)}</li>)}</ul>
      </div>}
      <button className="btn" disabled={busy}>
        <Save size={17} />
        {busy ? t('جارٍ العمل…', 'Working…') : t('حفظ المشروع', 'Save project')}
      </button>
      <p className={success ? 'form-success' : 'form-error'} role="status">{message}</p>
      {saved?.id && <Link className="small-btn" href={href('/admin/projects/' + saved.id + '/preview')}><Eye size={15} />{t('معاينة النسخة المحفوظة', 'Preview saved version')}</Link>}
      {success && p.published && !p.archived && <Link className="small-btn" href={href('/work/' + p.slug)}>{t('عرض المشروع المنشور', 'View published project')}</Link>}
      <Link className="text-link" href={href('/admin')}>{t('العودة للإدارة', 'Back to admin')}</Link>
    </aside>
  </form>;
}
