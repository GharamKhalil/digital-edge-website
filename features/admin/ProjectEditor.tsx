// features/admin/ProjectEditor.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import { Save } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useSite } from '../../components/site';
import { services, portfolioServices } from '../../content/access';
import type { Project } from '../../lib/types';
import { demoMeta } from '../demos/demoMeta';
export function ProjectEditor({ initial }: {
  initial?: Project;
}) {
  const { t, href } = useSite(); const [p, setP] = useState<Project>(initial || { id: '', slug: '', title: '', titleEn: '', description: '', descriptionEn: '', category: 'websites', kind: 'client', cover: '', gallery: [], published: false, featured: false, demo: '', url: '', challenge: '', scope: '' }); const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [success, setSuccess] = useState(false); const update = (key: keyof Project, value: unknown) => { setP(x => ({ ...x, [key]: value })); setSuccess(false); }; async function upload(file: File | undefined, gallery = false) {
    if (!file)
      return; setBusy(true); setMessage(''); try {
        const fd = new FormData();
        fd.append('file', file);
        const r = await fetch('/api/media', { method: 'POST', body: fd });
        const d = await r.json() as {
          error?: string;
          url: string;
        };
        if (!r.ok || !d.url)
          throw Error(d.error || t('تعذر رفع الصورة.', 'Could not upload the image.'));
        if (gallery)
          update('gallery', [...(p.gallery || []), d.url]);
        else
          update('cover', d.url);
      }
    catch (e) {
      setMessage(e instanceof Error ? e.message : 'Upload failed');
    }
    finally {
      setBusy(false);
    }
  } async function save(e: React.FormEvent) {
    e.preventDefault(); if (busy)
      return; setBusy(true); setMessage(''); try {
        const r = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...p, id: p.id || undefined }) });
        const d = await r.json() as Project & {
          error?: string;
        };
        if (!r.ok || !d.id || d.slug !== p.slug)
          throw Error(d.error || t('تعذر تأكيد حفظ المشروع.', 'Could not confirm the project was saved.'));
        setP(d);
        setSuccess(true);
        setMessage(t('حُفظ المشروع بنجاح.', 'Project saved.'));
      }
    catch (e) {
      setSuccess(false);
      setMessage(e instanceof Error ? e.message : 'Save failed');
    }
    finally {
      setBusy(false);
    }
  } return <form className="project-editor" onSubmit={save}>
    <div className="editor-main">
      <div className="form-grid">
        <label>
          {t('الاسم بالعربية', 'Arabic title')}
          <input required minLength={2} maxLength={180} value={p.title} onChange={e => update('title', e.target.value)} />
        </label>
        <label>
          {t('الاسم بالإنجليزية', 'English title')}
          <input value={p.titleEn || ''} onChange={e => update('titleEn', e.target.value)} />
        </label>
      </div>
      <label>
        {t('الرابط المختصر — حروف إنجليزية وشرطات', 'URL slug — lowercase letters and hyphens')}
        <input required pattern="[a-z0-9]+(-[a-z0-9]+)*" dir="ltr" value={p.slug} onChange={e => update('slug', e.target.value)} />
      </label>
      <label>
        {t('وصف عربي', 'Arabic description')}
        <textarea required minLength={5} maxLength={1000} value={p.description} onChange={e => update('description', e.target.value)} />
      </label>
      <label>
        {t('وصف إنجليزي', 'English description')}
        <textarea maxLength={1000} value={p.descriptionEn || ''} onChange={e => update('descriptionEn', e.target.value)} />
      </label>
      <label>
        {t('الفكرة والاحتياج', 'Idea and challenge')}
        <textarea maxLength={5000} value={p.challenge || ''} onChange={e => update('challenge', e.target.value)} />
      </label>
      <label>
        {t('نطاق عمل الفريق', 'Team contribution')}
        <textarea maxLength={5000} value={p.scope || ''} onChange={e => update('scope', e.target.value)} />
      </label>
      <label>
        {t('رابط الموقع الخارجي — HTTPS', 'External website — HTTPS')}
        <input type="url" value={p.url || ''} onChange={e => update('url', e.target.value)} placeholder="https://" />
      </label>
      <label>
        {t('رابط تجربة خارجية — اختياري', 'External demo URL — optional')}
        <input type="url" value={p.demoUrl || ''} onChange={e => update('demoUrl', e.target.value)} placeholder="https://" />
      </label>
      <label>
        {t('رابط فيديو الاستخدام — اختياري', 'Walkthrough video URL — optional')}
        <input type="url" value={p.videoUrl || ''} onChange={e => update('videoUrl', e.target.value)} placeholder="https://" />
      </label>
      <label>
        {t('تجربة داخلية مرتبطة — اختياري', 'Linked internal demo — optional')}
        <select value={p.demo || ''} onChange={e => update('demo', e.target.value)}>
          <option value="">
            {t('بدون', 'None')}
          </option>
          {Object.entries(demoMeta).map(([id, d]) => <option value={id} key={id}>
            {t(d.ar, d.en)}
          </option>)}
        </select>
      </label>
      <label>
        {t('معرض الصور — حتى ١٢ صورة', 'Gallery — up to 12 images')}
        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy || (p.gallery?.length || 0) >= 12} onChange={e => upload(e.target.files?.[0], true)} />
      </label>
      <div className="editor-gallery">
        {p.gallery?.map((url, i) => <div key={i}>
          <img src={url} alt="" />
          <button type="button" className="small-btn" onClick={() => update('gallery', p.gallery?.filter((_, n) => n !== i))}>
            {t('إزالة من المعرض', 'Remove from gallery')}
          </button>
        </div>)}
      </div>
    </div>
    <aside className="editor-aside">
      <label>
        {t('نوع العمل', 'Work type')}
        <select value={p.kind} onChange={e => update('kind', e.target.value)}>
          <option value="client">
            {t('مشروع عميل', 'Client project')}
          </option>
          <option value="team">
            {t('من أعمال الفريق', 'Team work')}
          </option>
          <option value="demo">
            {t('نموذج تطبيقي', 'Concept demo')}
          </option>
        </select>
      </label>
      <label>
        {t('الخدمة المرتبطة', 'Related service')}
        <select value={p.category} onChange={e => update('category', e.target.value)}>
          {services.map(s => <option value={s.slug} key={s.slug}>
            {t(s.ar, s.en)}
          </option>)}
          {portfolioServices.filter(s=>!services.some(item=>item.slug===s.slug)).map(s=><option value={s.slug} key={s.slug}>{t(s.name.ar,s.name.en)}</option>)}
        </select>
      </label>
      <label>
        {t('صورة الغلاف', 'Cover image')}
        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e => upload(e.target.files?.[0])} />
      </label>
      <small>PNG / JPG / WEBP · 5 MB</small>
      {p.cover && <img className="editor-cover" src={p.cover} alt="" />}
      <label>
        {t('أو مسار صورة موجودة', 'Or an existing image path')}
        <input required value={p.cover} onChange={e => update('cover', e.target.value)} placeholder="/assets/web.webp" />
      </label>
      <label>
        {t('ترتيب الظهور — الأصغر أولًا', 'Display order — lower first')}
        <input type="number" min="0" max="10000" value={p.order ?? 100} onChange={e => update('order', Number(e.target.value))} />
      </label>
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
      <button className="btn" disabled={busy}>
        <Save size={17} />
        {busy ? t('جارٍ العمل…', 'Working…') : t('حفظ المشروع', 'Save project')}
      </button>
      <p className={success ? 'form-success' : 'form-error'} role="status">
        {message}
      </p>
      {success && p.published && !p.archived && <Link className="small-btn" href={href('/work/' + p.slug)}>
        {t('عرض المشروع المنشور', 'View published project')}
      </Link>}
      <Link className="text-link" href="/admin">
        {t('العودة للإدارة', 'Back to admin')}
      </Link>
    </aside>
  </form>;
}
