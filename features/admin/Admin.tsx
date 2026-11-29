// features/admin/Admin.tsx — لوحة الإدارة: بوابة الدخول، نظرة عامة، المشاريع، وطلبات العملاء.
// الحماية الفعلية على الخادم في كل مسار API؛ إخفاء العناصر هنا لا يُعد حماية.
'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FolderOpen, LogOut, Mail, Search, Trash2 } from 'lucide-react';

import { useSite, PageHero, Button } from '../../components/site';
import { serviceCatalog } from '../../content/catalog/services';
import type { Project } from '../../lib/types';
import { ProjectEditor } from './ProjectEditor';

type Inquiry = { id: string; name: string; email: string; phone: string; service: string; details: string; status: string; createdAt: string; attachment?: string; notes?: string };

const inquiryStatuses: Record<string, [string, string]> = {
  new: ['جديد', 'New'],
  reviewing: ['قيد المراجعة', 'In review'],
  contacted: ['تم التواصل', 'Contacted'],
  closed: ['مغلق', 'Closed'],
};

const projectStates = {
  published: ['منشور', 'Published'],
  draft: ['مسودة', 'Draft'],
  archived: ['مؤرشف', 'Archived'],
} as const satisfies Record<string, [string, string]>;

const stateOf = (project: Project): keyof typeof projectStates => project.archived ? 'archived' : project.published ? 'published' : 'draft';

async function fetchData(): Promise<[Project[], Inquiry[]]> {
  const read = async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(url);
    return response.json();
  };
  return Promise.all([read('/api/projects?all=1') as Promise<Project[]>, read('/api/inquiries') as Promise<Inquiry[]>]);
}

export function Admin({ authorized, authenticated, mode = 'home', initial }: { authorized: boolean; authenticated: boolean; mode?: string; initial?: Project }) {
  const { t, lang, href } = useSite();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [inquiryFilter, setInquiryFilter] = useState('all');
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [tab, setTab] = useState(mode === 'inquiries' ? 'inquiries' : 'projects');
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!authorized || mode === 'editor') return;
    let active = true;
    fetchData().then(([p, i]) => { if (!active) return; setProjects(p); setInquiries(i); setLoadFailed(false); })
      .catch(() => { if (active) setLoadFailed(true); });
    return () => { active = false; };
  }, [authorized, mode, attempt]);

  async function enroll() {
    setBusy(true);
    const response = await fetch('/api/admin-enroll', { method: 'POST' });
    if (response.ok) window.location.reload();
    else { setStatus((await response.json() as { error: string }).error); setBusy(false); }
  }

  async function changeInquiry(request: () => Promise<Response>, done: string) {
    setBusy(true);
    try {
      const response = await request();
      if (!response.ok) throw new Error();
      const [p, i] = await fetchData();
      setProjects(p);
      setInquiries(i);
      setStatus(done);
      return true;
    } catch {
      setStatus(t('تعذر الحفظ', 'Could not save'));
      return false;
    } finally {
      setBusy(false);
    }
  }
  function saveInquiry() {
    if (!selected) return;
    changeInquiry(() => fetch('/api/inquiries', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: selected.id, status: selected.status, notes: selected.notes || '' }) }), t('حُفظت التعديلات', 'Changes saved'));
  }
  async function deleteInquiry() {
    if (!selected || !window.confirm(t('سيُحذف هذا الطلب ومرفقه نهائيًا ولا يمكن استعادته. هل تريد المتابعة؟', 'This inquiry and its attachment will be permanently deleted and cannot be recovered. Continue?'))) return;
    if (await changeInquiry(() => fetch('/api/inquiries?id=' + encodeURIComponent(selected.id), { method: 'DELETE' }), t('حُذف الطلب', 'Inquiry deleted'))) setSelected(null);
  }

  const signOut = <a className="small-btn admin-signout" href="/signout-with-chatgpt?return_to=%2Fadmin" target="_top"><LogOut size={15} />{t('تسجيل الخروج', 'Sign out')}</a>;

  if (!authorized) return <>
    <PageHero label={t('إدارة الموقع', 'SITE ADMINISTRATION')} title={t('إدارة أعمالك وطلباتك.', 'Manage projects & inquiries.')} desc={t('دخول محمي بحساب ChatGPT وصلاحية إدارية على الخادم.', 'Protected by ChatGPT sign-in and server-side authorization.')} />
    <section className="container section admin-gate">
      {authenticated ? <>
        <h2>{t('تفعيل الإدارة للمالك', 'Owner enrollment')}</h2>
        <p>{t('تفعيل أول حساب إداري متاح للمالك في النسخة الخاصة فقط. بعد التفعيل يصبح الوصول محصورًا بهذا الحساب.', 'Initial enrollment is available to the owner in the private site only. Once enrolled, administration is restricted to this account.')}</p>
        <button className="btn" disabled={busy} onClick={enroll}>{busy ? t('جارٍ التفعيل…', 'Enrolling…') : t('تفعيل حسابي كمدير', 'Enroll my account')}</button>
        {signOut}
      </> : <a className="btn" href="/signin-with-chatgpt?return_to=%2Fadmin" target="_top">{t('الدخول باستخدام ChatGPT', 'Sign in with ChatGPT')}</a>}
      <p role="status">{status}</p>
    </section>
  </>;

  if (mode === 'editor') return <>
    <PageHero label={t('إدارة الموقع / المشاريع', 'ADMIN / PROJECTS')} title={initial ? t('تعديل المشروع', 'Edit project') : t('إضافة عمل جديد', 'Add a new project')} desc={t('يمكنك حفظ مسودة أو نشر العمل لعرضه في الموقع.', 'Save as a draft or publish to display the project on your site.')} />
    <section className="container section"><ProjectEditor initial={initial} /></section>
  </>;

  const serviceName = (id: string) => { const service = serviceCatalog.find(item => item.id === id); return service ? service.shortName[lang] : id; };
  const query = search.trim().toLocaleLowerCase();
  const visibleProjects = projects.filter(p => (projectFilter === 'all' || stateOf(p) === projectFilter) && (p.title + ' ' + (p.titleEn || '') + ' ' + p.slug).toLocaleLowerCase().includes(query));
  const visibleInquiries = inquiries.filter(i => inquiryFilter === 'all' || i.status === inquiryFilter).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const date = (value: string) => new Date(value).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-GB');

  return <>
    <PageHero label={t('لوحة الإدارة', 'ADMINISTRATION')} title={t('كل أعمالك، في مكان واحد.', 'Everything, in one place.')} desc={t('إضافة المشاريع ومراجعة الطلبات وتحديث حالتها.', 'Add projects, review inquiries and update their status.')} />
    <section className="container section">
      <div className="metrics admin-metrics">
        <div><small>{t('الأعمال المنشورة', 'Published projects')}</small><strong>{projects.filter(p => stateOf(p) === 'published').length}</strong></div>
        <div><small>{t('المسودات', 'Drafts')}</small><strong>{projects.filter(p => stateOf(p) === 'draft').length}</strong></div>
        <div><small>{t('المؤرشفة', 'Archived')}</small><strong>{projects.filter(p => stateOf(p) === 'archived').length}</strong></div>
        <div><small>{t('الطلبات الجديدة', 'New inquiries')}</small><strong>{inquiries.filter(i => i.status === 'new').length}</strong></div>
      </div>
      <div className="admin-toolbar">
        <div className="pills" role="group" aria-label={t('أقسام الإدارة', 'Admin sections')}>
          <button className={tab === 'projects' ? 'active' : ''} aria-pressed={tab === 'projects'} onClick={() => setTab('projects')}><FolderOpen size={17} />{t('الأعمال', 'Projects')}</button>
          <button className={tab === 'inquiries' ? 'active' : ''} aria-pressed={tab === 'inquiries'} onClick={() => setTab('inquiries')}><Mail size={17} />{t('طلبات العملاء', 'Inquiries')}</button>
        </div>
        <div className="admin-actions"><Button to="/admin/projects/new">{t('إضافة مشروع', 'Add project')}</Button>{signOut}</div>
      </div>
      {loadFailed && <p className="form-error admin-load-error" role="alert">{t('تعذر تحميل البيانات.', 'Could not load the data.')} <button className="small-btn" onClick={() => setAttempt(value => value + 1)}>{t('إعادة المحاولة', 'Retry')}</button></p>}
      {tab === 'projects' ? <>
        <div className="admin-filters">
          <label className="search-field"><Search size={17} /><span className="sr-only">{t('ابحث عن عمل', 'Search projects')}</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('ابحث عن عمل', 'Search projects')} /></label>
          <label><span className="sr-only">{t('حالة المشروع', 'Project status')}</span>
            <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)}>
              <option value="all">{t('كل الحالات', 'All statuses')}</option>
              {Object.entries(projectStates).map(([id, label]) => <option key={id} value={id}>{t(label[0], label[1])}</option>)}
            </select>
          </label>
        </div>
        <div className="admin-project-list">
          {visibleProjects.map(p => <div key={p.id}>
            {p.cover ? <img src={p.cover} alt="" /> : <span className="admin-no-cover" aria-hidden="true">—</span>}
            <div><h3>{lang === 'ar' ? p.title : p.titleEn || p.title}</h3><small dir="ltr">{p.slug}</small><span className="admin-service">{serviceName(p.category)}</span></div>
            <span className="status-tag">{t(projectStates[stateOf(p)][0], projectStates[stateOf(p)][1])}</span>
            <Link className="small-btn" href={href('/admin/projects/' + p.id + '/preview')}>{t('معاينة', 'Preview')}</Link>
            <Link className="small-btn" href={href('/admin/projects/' + p.id + '/edit')}>{t('تعديل', 'Edit')}</Link>
          </div>)}
          {!visibleProjects.length && <p className="admin-none">{t('لا توجد أعمال مطابقة.', 'No matching projects.')}</p>}
        </div>
      </> : <>
        <div className="admin-filters">
          <label><span className="sr-only">{t('حالة الطلب', 'Inquiry status')}</span>
            <select value={inquiryFilter} onChange={e => { setInquiryFilter(e.target.value); setSelected(null); }}>
              <option value="all">{t('كل الطلبات', 'All inquiries')}</option>
              {Object.entries(inquiryStatuses).map(([id, label]) => <option key={id} value={id}>{t(label[0], label[1])}</option>)}
            </select>
          </label>
          <p role="status">{status}</p>
        </div>
        <div className="admin-inquiries">
          {visibleInquiries.length ? <div className="inquiry-list">
            {visibleInquiries.map(i => <button className={selected?.id === i.id ? 'selected' : ''} onClick={() => { setSelected(i); setStatus(''); }} key={i.id}>
              <strong>{i.name}</strong><small>{serviceName(i.service)} · {date(i.createdAt)}</small>
              <span className="status-tag">{inquiryStatuses[i.status] ? t(inquiryStatuses[i.status][0], inquiryStatuses[i.status][1]) : i.status}</span>
            </button>)}
          </div> : <div className="empty-state"><Mail /><h3>{t('لا توجد طلبات', 'No inquiries')}</h3><p>{t('ستظهر الطلبات المحفوظة من نماذج الموقع هنا.', 'Saved form submissions will appear here.')}</p></div>}
          {selected && <div className="inquiry-detail">
            <h2>{selected.name}</h2>
            <p dir="ltr"><a href={'mailto:' + selected.email}>{selected.email}</a><br />{selected.phone && <a href={'tel:' + selected.phone}>{selected.phone}</a>}</p>
            <pre>{selected.details}</pre>
            {selected.attachment && <a className="small-btn" href={'/media/' + selected.attachment} target="_blank" rel="noreferrer">{t('تحميل المرفق الخاص', 'Download private attachment')}</a>}
            <label>{t('الحالة', 'Status')}<select aria-label={t('الحالة', 'Status')} value={selected.status} onChange={e => setSelected({ ...selected, status: e.target.value })}>{Object.entries(inquiryStatuses).map(([id, label]) => <option key={id} value={id}>{t(label[0], label[1])}</option>)}</select></label>
            <label>{t('ملاحظات داخلية', 'Internal notes')}<textarea maxLength={8000} value={selected.notes || ''} onChange={e => setSelected({ ...selected, notes: e.target.value })} /></label>
            <div className="admin-actions">
              <button className="btn" disabled={busy} onClick={saveInquiry}>{t('حفظ التحديث', 'Save changes')}</button>
              <button className="small-btn admin-delete" disabled={busy} onClick={deleteInquiry}><Trash2 size={15} />{t('حذف الطلب', 'Delete inquiry')}</button>
            </div>
          </div>}
        </div>
      </>}
    </section>
  </>;
}
