'use client';
// قسم الخدمات في الرئيسية (المرحلة 07): فهرس تحريري للخدمات الثماني مجمعة بالمسارات الثلاثة، لكل خدمة اسم وفائدة ورابط.
// الأسماء والعبارات من السجل الموحد (content/catalog/services.ts) والمجموعات من content/service-groups.ts؛ لا نصوص خدمات هنا.
// على الكمبيوتر بفأرة: رسم الخدمة المعتمد يطفو بجوار المؤشر عند المرور على صفها (GSAP). الجوال: قائمة نظيفة دون صور.
import Link from 'next/link';
import {useRef, useState} from 'react';
import {ensureGsap, FINE_POINTER_DESKTOP, gsap, useGSAP} from '../../../animations/gsap';
import {motionTokens as m} from '../../../animations/motion-tokens';
import {Stagger} from '../../../animations/Reveal';
import {serviceById} from '../../../content/catalog/services';
import {serviceGroups} from '../../../content/service-groups';
import {Arrow, Button, Eyebrow, useSite} from '../../../shared/site/Site';

/** المسافة بين المؤشر والمعاينة بالبكسل. */
const CURSOR_GAP = 32;
const groups = serviceGroups.map(group => ({...group, items: group.services.map(id => serviceById(id)!)}));

export default function ServicesShowcase() {
  const {t, lang, href} = useSite();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useGSAP((context, contextSafe) => {
    const index = root.current;
    const preview = index?.querySelector<HTMLElement>('.services-preview');
    if (!index || !preview || !contextSafe) return;
    ensureGsap();
    const mm = gsap.matchMedia();
    mm.add(FINE_POINTER_DESKTOP, () => {
      const x = gsap.quickTo(preview, 'x', {duration: m.duration.transition, ease: m.ease.out});
      const y = gsap.quickTo(preview, 'y', {duration: m.duration.transition, ease: m.ease.out});
      const move = contextSafe((event: PointerEvent) => {
        const box = index.getBoundingClientRect();
        // بجوار المؤشر نحو نهاية السطر لا فوقه، فيبقى نص الصف الممرَّر عليه مقروءًا.
        const rtl = getComputedStyle(index).direction === 'rtl';
        x(event.clientX - box.left + (rtl ? -preview.offsetWidth - CURSOR_GAP : CURSOR_GAP));
        y(event.clientY - box.top - preview.offsetHeight / 2);
      });
      index.addEventListener('pointermove', move);
      return () => index.removeEventListener('pointermove', move);
    });
    return () => mm.revert();
  }, {scope: root});

  return <section className="home-services section" aria-labelledby="home-services-title">
    <div className="container">
      <div className="services-head">
        <div>
          <Eyebrow>{t('خدماتنا', 'Our services')}</Eyebrow>
          <h2 id="home-services-title">{t('حلول تبدأ من احتياجك', 'Solutions that start with your needs')}</h2>
        </div>
        <div>
          <p>{t('ثماني خدمات تغطي بناء الحل وتصميمه وتشغيله. اختر ما يناسب مرحلتك، ونتفق معك على النطاق.', 'Eight services that cover building, designing and running your solution. Choose a starting point and we’ll agree the scope together.')}</p>
          <Button to="/services" secondary>{t('جميع خدماتنا', 'All our services')}</Button>
        </div>
      </div>
      <div ref={root} className="services-index" data-active={active ? '' : undefined} onPointerLeave={() => setActive(null)}>
        {groups.map(group => <div key={group.id} className="services-track">
          <h3 className="services-track-title">{t(group.ar, group.en)}</h3>
          <Stagger as="ul" className="services-rows">
            {group.items.map(service => <li key={service.id}>
              <Link className="service-row" href={href('/services/' + service.slug)}
                onPointerEnter={event => { if (event.pointerType === 'mouse') setActive(service.id); }}>
                <span className="service-row-name">{service.shortName[lang]}</span>
                <span className="service-row-tagline">{service.tagline[lang]}</span>
                <span className="service-row-arrow" aria-hidden="true"><Arrow/></span>
              </Link>
            </li>)}
          </Stagger>
        </div>)}
        {/* معاينة زخرفية لرسم الخدمة (الكمبيوتر فقط)؛ الصور تُحمَّل عند أول ظهور للمعاينة. */}
        <div className="services-preview" aria-hidden="true">
          {groups.flatMap(group => group.items).map(service => <img key={service.id} className={active === service.id ? 'is-active' : ''}
            src={'/assets/' + service.asset + '.webp'} width={1000} height={800} alt="" loading="lazy" decoding="async"/>)}
        </div>
      </div>
    </div>
  </section>;
}
