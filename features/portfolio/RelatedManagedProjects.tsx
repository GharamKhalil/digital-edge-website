'use client';
import Link from 'next/link';
import {managedProjectsForService} from '../../content/access';
import type {Project} from '../../lib/types';
import {Eyebrow,useSite} from '../../shared/site/Site';

export function RelatedManagedProjects({slug,projects}:{slug:string;projects:Project[]}){
  const {t,lang,href}=useSite();
  const related=managedProjectsForService(projects,slug);
  if(!related.length)return null;
  return <section className="container section"><Eyebrow>{t('portfolio.relatedManagedProjects.relatedProjects')}</Eyebrow>
    <div className="pf-siblings">{related.map(p=><Link className="pf-sibling" key={p.id} href={href('/work/'+p.slug)}>
      <img className="pf-managed-cover" src={p.cover} alt="" width={1600} height={1000} loading="lazy"/><b>{lang==='en'?(p.titleEn||p.title):p.title}</b>
    </Link>)}</div>
  </section>;
}
