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

// تسميات حالات الطلبات والمشاريع في locales تحت admin.inquiryStatus وadmin.projectState.
type ProjectState = 'published' | 'draft' | 'archived';

const stateOf = (project: Project): ProjectState => project.archived ? 'archived' : project.published ? 'published' : 'draft';

async function fetchData(): Promise<[Project[], Inquiry[]]> {
  const read = async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(url);
    return response.json();
  };
  return Promise.all([read('/api/projects?all=1') as Promise<Project[]>, read('/api/inquiries') as Promise<Inquiry[]>]);
}

export function Admin({ authorized, authenticated, mode = 'home', initial }: { authorized: boolean; authenticated: boolean; mode?: string; initial?: Project }) {
  const { t, lang, href, messages } = useSite();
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
      setStatus(t('admin.page.couldSave'));
      return false;
    } finally {
      setBusy(false);
    }
  }
  function saveInquiry() {
    if (!selected) return;
    changeInquiry(() => fetch('/api/inquiries', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: selected.id, status: selected.status, notes: selected.notes || '' }) }), t('admin.page.changesSaved'));
  }
  async function deleteInquiry() {
    if (!selected || !window.confirm(t('admin.page.inquiryAttachmentPermanentlyDeleted'))) return;
    if (await changeInquiry(() => fetch('/api/inquiries?id=' + encodeURIComponent(selected.id), { method: 'DELETE' }), t('admin.page.inquiryDeleted'))) setSelected(null);
  }

  const signOut = <a className="small-btn admin-signout" href="/signout-with-chatgpt?return_to=%2Fadmin" target="_top"><LogOut size={15} />{t('admin.page.signOut')}</a>;

  if (!authorized) return <>
    <PageHero label={t('admin.page.siteAdministration')} title={t('admin.page.manageProjectsInquiries')} desc={t('admin.page.protectedChatgptSignServer')} />
    <section className="container section admin-gate">
      {authenticated ? <>
        <h2>{t('admin.page.ownerEnrollment')}</h2>
        <p>{t('admin.page.initialEnrollmentAvailableOwner')}</p>
        <button className="btn" disabled={busy} onClick={enroll}>{busy ? t('admin.page.enrolling') : t('admin.page.enrollMyAccount')}</button>
        {signOut}
      </> : <a className="btn" href="/signin-with-chatgpt?return_to=%2Fadmin" target="_top">{t('admin.page.signChatgpt')}</a>}
      <p role="status">{status}</p>
    </section>
  </>;

  if (mode === 'editor') return <>
    <PageHero label={t('admin.page.adminProjects')} title={initial ? t('admin.page.editProject') : t('admin.page.addNewProject')} desc={t('admin.page.saveDraftPublishDisplay')} />
    <section className="container section"><ProjectEditor initial={initial} /></section>
  </>;

  const serviceName = (id: string) => { const service = serviceCatalog.find(item => item.id === id); return service ? service.shortName[lang] : id; };
  const query = search.trim().toLocaleLowerCase();
  const visibleProjects = projects.filter(p => (projectFilter === 'all' || stateOf(p) === projectFilter) && (p.title + ' ' + (p.titleEn || '') + ' ' + p.slug).toLocaleLowerCase().includes(query));
  const visibleInquiries = inquiries.filter(i => inquiryFilter === 'all' || i.status === inquiryFilter).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const date = (value: string) => new Date(value).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-GB');

  return <>
    <PageHero label={t('admin.page.administration')} title={t('admin.page.everythingOnePlace')} desc={t('admin.page.addProjectsReviewInquiries')} />
    <section className="container section">
      <div className="metrics admin-metrics">
        <div><small>{t('admin.page.publishedProjects')}</small><strong>{projects.filter(p => stateOf(p) === 'published').length}</strong></div>
        <div><small>{t('admin.page.drafts')}</small><strong>{projects.filter(p => stateOf(p) === 'draft').length}</strong></div>
        <div><small>{t('admin.page.archived')}</small><strong>{projects.filter(p => stateOf(p) === 'archived').length}</strong></div>
        <div><small>{t('admin.page.newInquiries')}</small><strong>{inquiries.filter(i => i.status === 'new').length}</strong></div>
      </div>
      <div className="admin-toolbar">
        <div className="pills" role="group" aria-label={t('admin.page.adminSections')}>
          <button className={tab === 'projects' ? 'active' : ''} aria-pressed={tab === 'projects'} onClick={() => setTab('projects')}><FolderOpen size={17} />{t('admin.page.projects')}</button>
          <button className={tab === 'inquiries' ? 'active' : ''} aria-pressed={tab === 'inquiries'} onClick={() => setTab('inquiries')}><Mail size={17} />{t('admin.page.inquiries')}</button>
        </div>
        <div className="admin-actions"><Button to="/admin/projects/new">{t('admin.page.addProject')}</Button>{signOut}</div>
      </div>
      {loadFailed && <p className="form-error admin-load-error" role="alert">{t('admin.page.couldLoadData')} <button className="small-btn" onClick={() => setAttempt(value => value + 1)}>{t('admin.page.retry')}</button></p>}
      {tab === 'projects' ? <>
        <div className="admin-filters">
          <label className="search-field"><Search size={17} /><span className="sr-only">{t('admin.page.searchProjects')}</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('admin.page.searchProjects')} /></label>
          <label><span className="sr-only">{t('admin.page.projectStatus')}</span>
            <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)}>
              <option value="all">{t('admin.page.statuses')}</option>
              {Object.entries(messages.admin.projectState).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
        <div className="admin-project-list">
          {visibleProjects.map(p => <div key={p.id}>
            {p.cover ? <img src={p.cover} alt="" /> : <span className="admin-no-cover" aria-hidden="true">—</span>}
            <div><h3>{lang === 'ar' ? p.title : p.titleEn || p.title}</h3><small dir="ltr">{p.slug}</small><span className="admin-service">{serviceName(p.category)}</span></div>
            <span className="status-tag">{messages.admin.projectState[stateOf(p)]}</span>
            <Link className="small-btn" href={href('/admin/projects/' + p.id + '/preview')}>{t('admin.page.preview')}</Link>
            <Link className="small-btn" href={href('/admin/projects/' + p.id + '/edit')}>{t('admin.page.edit')}</Link>
          </div>)}
          {!visibleProjects.length && <p className="admin-none">{t('admin.page.matchingProjects')}</p>}
        </div>
      </> : <>
        <div className="admin-filters">
          <label><span className="sr-only">{t('admin.page.inquiryStatus')}</span>
            <select value={inquiryFilter} onChange={e => { setInquiryFilter(e.target.value); setSelected(null); }}>
              <option value="all">{t('admin.page.inquiries2')}</option>
              {Object.entries(messages.admin.inquiryStatus).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <p role="status">{status}</p>
        </div>
        <div className="admin-inquiries">
          {visibleInquiries.length ? <div className="inquiry-list">
            {visibleInquiries.map(i => <button className={selected?.id === i.id ? 'selected' : ''} onClick={() => { setSelected(i); setStatus(''); }} key={i.id}>
              <strong>{i.name}</strong><small>{serviceName(i.service)} · {date(i.createdAt)}</small>
              <span className="status-tag">{messages.admin.inquiryStatus[i.status as keyof typeof messages.admin.inquiryStatus] ?? i.status}</span>
            </button>)}
          </div> : <div className="empty-state"><Mail /><h3>{t('admin.page.inquiries3')}</h3><p>{t('admin.page.savedFormSubmissionsAppear')}</p></div>}
          {selected && <div className="inquiry-detail">
            <h2>{selected.name}</h2>
            <p dir="ltr"><a href={'mailto:' + selected.email}>{selected.email}</a><br />{selected.phone && <a href={'tel:' + selected.phone}>{selected.phone}</a>}</p>
            <pre>{selected.details}</pre>
            {selected.attachment && <a className="small-btn" href={'/media/' + selected.attachment} target="_blank" rel="noreferrer">{t('admin.page.downloadPrivateAttachment')}</a>}
            <label>{t('admin.page.status')}<select aria-label={t('admin.page.status')} value={selected.status} onChange={e => setSelected({ ...selected, status: e.target.value })}>{Object.entries(messages.admin.inquiryStatus).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
            <label>{t('admin.page.internalNotes')}<textarea maxLength={8000} value={selected.notes || ''} onChange={e => setSelected({ ...selected, notes: e.target.value })} /></label>
            <div className="admin-actions">
              <button className="btn" disabled={busy} onClick={saveInquiry}>{t('admin.page.saveChanges')}</button>
              <button className="small-btn admin-delete" disabled={busy} onClick={deleteInquiry}><Trash2 size={15} />{t('admin.page.deleteInquiry')}</button>
            </div>
          </div>}
        </div>
      </>}
    </section>
  </>;
}
