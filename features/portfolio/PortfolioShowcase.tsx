'use client';
import Link from 'next/link';
import {ExternalLink,Play} from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {Eyebrow,useSite} from '../../shared/site/Site';
import {galleryItemsForService,portfolioServices} from '../../content/access';
import type {Project} from '../../lib/types';
import {ProjectPoster} from './ProjectPoster';
import {useStackedGallery} from '../../animations/stacked-gallery';

/** Scroll-driven showcase: the visual switches service as the visitor scrolls, previewing up to 3 published works.
 * الاختيار من galleryItemsForService (content/access.ts): أعمال الإدارة المنشورة، ثم النماذج المبنية، ثم النماذج التفاعلية. */
export function PortfolioShowcase({managedProjects=[]}:{managedProjects?:Project[]}) {
  const { t, lang, href } = useSite();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const media=matchMedia('(max-width: 900px)');
    let io:IntersectionObserver|null=null;
    function observe(){
      io?.disconnect();
      if(media.matches)return;
      io=new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index)); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      refs.current.forEach(el => el && io?.observe(el));
    }
    observe();media.addEventListener('change',observe);
    return () => {io?.disconnect();media.removeEventListener('change',observe)};
  }, []);
  const s = portfolioServices[active];
  const items = galleryItemsForService(s.id, managedProjects);
  const stage = useRef<HTMLDivElement>(null);
  useStackedGallery(stage, s.id, lang);
  return <section className="pf-showcase" aria-labelledby="pf-showcase-title">
    <div className="container">
      <div className="section-heading"><div><Eyebrow>{t(portfolioServices.length + ' خدمات', portfolioServices.length + ' SERVICES')}</Eyebrow>
        <h2 id="pf-showcase-title">{t('معرض حي لما نبنيه.', 'A living gallery of what we build.')}</h2>
        <p>{t('مرّر لاستعراض الخدمات وأعمالها المنشورة؛ النماذج التطبيقية من تطوير الشركة ببيانات تجريبية.', 'Scroll through the services and their published work; applied concepts are built by our team with sample data.')}</p></div></div>
      <div className="pf-showcase-grid">
        <ol className="pf-showcase-list" onScroll={event=>{
          if(!matchMedia('(max-width: 900px)').matches)return;
          const list=event.currentTarget,center=list.getBoundingClientRect().left+list.clientWidth/2;
          let closest=0,distance=Infinity;
          Array.from(list.children).forEach((item,index)=>{const rect=item.getBoundingClientRect(),d=Math.abs(rect.left+rect.width/2-center);if(d<distance){distance=d;closest=index}});
          setActive(closest);
        }}>
          {portfolioServices.map((x, i) => <li key={x.slug} ref={el => { refs.current[i] = el; }} data-index={i} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onTouchStart={()=>setActive(i)} className={i === active ? 'active' : ''}>
            <Link href={href('/services/' + x.slug)}><span>{String(x.order).padStart(2, '0')}</span><div><b>{x.name[lang]}</b><small>{x.tagline[lang]}</small></div></Link>
          </li>)}
        </ol>
        <div className="pf-showcase-stage" style={{ '--svc': s.accent } as React.CSSProperties}>
          <div className="pf-showcase-sticky" ref={stage}>
            <div key={s.slug} className="pf-showcase-cards" data-motion="gsap">
              {items.map((item,i)=>item.source==='concept'
                ? <Link key={item.key} href={href(item.href)} className={'pf-showcase-card c'+i}>
                    <ProjectPoster project={item.project} lang={lang} /><span><b>{item.project.name[lang]}</b>{item.project.status === 'live' && <em><Play size={11} />{t('مباشر', 'Live')}</em>}</span>
                  </Link>
                : <Link key={item.key} href={href(item.href)} className={'pf-showcase-card c'+i}>
                    <img src={item.project.cover} alt="" width={1600} height={1000} loading="lazy" /><span><b>{lang==='en'?(item.project.titleEn||item.project.title):item.project.title}</b>{item.source==='sample'&&<em>{t('نموذج', 'Demo')}</em>}</span>
                  </Link>)}
              {!items.length&&<p className="pf-showcase-empty">{t('أعمال هذه الخدمة قيد التجهيز وستُضاف عند اكتمالها. يمكنك الاطلاع على تفاصيل الخدمة أو طلب مشروع.', 'Work for this service is being prepared and will be added when ready. You can explore the service or request a project.')}</p>}
            </div>
            <Link className="btn" href={href('/services/' + s.slug)}>{s.name[lang]}<ExternalLink size={15} /></Link>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

