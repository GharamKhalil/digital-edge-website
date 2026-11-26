'use client';
// Expertise: المكون والتفاعل الخاص بالقسم. التنسيق في Expertise.css
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { services } from '../../../content/services';
import { Arrow, SectionHeading, useSite } from '../../../shared/site/Site';
import { expertiseGroups as groups } from '../content';
export default function Expertise() {
  const { t, href } = useSite();
  const [selected, setSelected] = useState(0);
  const current = groups[selected];
  return (<section id="services" className="section container studio-services">
    <SectionHeading label={t('01 / خبراتنا', '01 / OUR EXPERTISE')} title={t('الإبداع والتقنية، في فريق واحد.', 'Creative minds. Technical depth.')} desc={t('نختار لمشروعك ما يحتاجه، ونجمع التخصصات حول النتيجة.', 'The right disciplines, brought together around your project.')} action={{ text: t('استكشف جميع الخدمات', 'Explore all services'), url: '/services' }} />
    <div className="expertise-layout">
      <div className="expertise-list">
        {groups.map((g, i) => <button key={i} className={selected === i ? 'selected' : ''} aria-expanded={selected === i} aria-controls="expertise-preview" onClick={() => setSelected(i)}>
          <span className="expertise-index">0{i + 1}</span>
          <div>
            <h3>
              {t(g.ar, g.en)}
            </h3>
            {selected === i && <p>
              {t(g.desc, g.descEn)}
            </p>}
          </div>
          <span className="expertise-toggle">
            {selected === i ? <Arrow /> : <Plus size={18} />}
          </span>
        </button>)}
        <div className="expertise-footnote">
          <span />
          {t('حلول مخصصة، بنطاق واضح وتسليم منظّم.', 'Custom solutions. Clear scope. Thoughtful delivery.')}
        </div>
      </div>
      <div className="expertise-preview" id="expertise-preview">
        <div className="expertise-preview-art">
          <span className="preview-code">ME / 0{selected + 1}</span>
          <img key={selected} src={'/assets/' + current.asset + '.webp'} alt={t(current.ar, current.en)} loading="lazy" />
        </div>
        <div className="expertise-links">
          {services.filter(service => current.services.includes(service.slug)).map(service => <Link key={service.slug} href={href('/services/' + service.slug)}>
            {t(service.ar, service.en)}
            <Arrow />
          </Link>)}
        </div>
      </div>
    </div>
  </section>);
}
