'use client';
// واجهة البداية: رسالة ثابتة وزرّان، وثماني خدمات بمشاهد متزامنة (نموذج مبني أو تصور استعراضي).
// المحتوى في ./content.ts والتنسيق في ./HomeHero.css. الحركة من animations/ (التفاصيل في docs/MOTION-SYSTEM.md):
// - الدخول يعمل من أول فتح (وبعد التنقل داخل الموقع): حالة البداية في CSS منذ أول إطار (إزاحة وخفوت جزئي، لا إخفاء)،
//   ثم يستقر بها خط زمني واحد: الخلفية، العنوان كلمة كلمة، السطر الدوّار والوصف، الزرّان، المشهد وتفاصيله.
//   الرسالة مقروءة والزرّان يعملان طوال ذلك. دون JavaScript أو مع تقليل الحركة: كل شيء في موضعه مباشرة.
// - المشهد يميل مع المؤشر وينزاح مع التمرير على الكمبيوتر بفأرة فقط.
import {Fragment, useEffect, useRef, useState} from 'react';
import {Pause, Play} from 'lucide-react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {brand} from '../../../config/brand';
import {ensureGsap, FINE_POINTER_DESKTOP, gsap, MOTION_OK, useGSAP} from '../../../animations/gsap';
import {motionTokens as m} from '../../../animations/motion-tokens';
import {settleOnTime} from '../../../animations/settle';
import {Button, useSite} from '../../../shared/site/Site';
import {HERO_IMAGE_SIZE, heroCopy, heroSlides, heroServicesLabel} from './content';

/** أقصى ميل للمشهد بالدرجات، وأقصى إزاحة للتفاصيل بالبكسل، ومدى الانزياح مع التمرير. */
const TILT = {x: 4, y: 6};
const DRIFT = [18, -14];
const SCROLL_DRIFT = 56;
/** الخصائص التي تكتبها حركة الدخول ثم تُزال عند انتهائها، فيعود كل عنصر لقيمة CSS النهائية. */
const ENTRANCE_PROPS = 'transform,opacity';

export default function HomeHero() {
  const {t, lang} = useSite();
  const root = useRef<HTMLElement>(null);
  // مؤشر واحد للنص والمشهد؛ لا مؤقت مستقل ولا حركة تُبقي عبارة سابقة ظاهرة.
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [canMove, setCanMove] = useState(false);
  const slide = heroSlides[activeIndex];
  const heroShowcase = slide.showcase;
  useEffect(() => {
    const query = window.matchMedia(MOTION_OK);
    const update = () => setCanMove(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!canMove || paused || heroSlides.length < 2) return;
    let timer: number | undefined;
    let cancelled = false;
    const next = (activeIndex + 1) % heroSlides.length;
    const upcoming = heroSlides[next].showcase;
    // التحميل المسبق للمشهد التالي فقط. لا تعرض تسمية جديدة قبل جاهزية الصورة.
    const images = [upcoming.screen, ...upcoming.details].map(src => {
      const image = new Image();
      image.src = src;
      return typeof image.decode === 'function' ? image.decode().catch(() => undefined) : Promise.resolve();
    });
    const ready = Promise.all(images);
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        void ready.then(() => { if (!cancelled && !document.hidden) setActiveIndex(next); });
      }, m.rotateInterval);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => { cancelled = true; window.clearTimeout(timer); document.removeEventListener('visibilitychange', schedule); };
  }, [activeIndex, canMove, paused]);

  useGSAP((context, contextSafe) => {
    const section = root.current;
    if (!section || !contextSafe) return;
    ensureGsap(ScrollTrigger);
    const pick = (selector: string) => [...section.querySelectorAll<HTMLElement>(selector)];
    const parallax = section.querySelector<HTMLElement>('.hero-parallax');
    const stage = section.querySelector<HTMLElement>('.hero-stage');
    const details = pick('.hero-detail');
    // data-entered يُنهي حالة البداية في CSS. يُضبط فورًا إن لم تُطبَّق حالة بداية (دون علم الحركة أو مع تقليلها).
    const entered = () => section.setAttribute('data-entered', '');
    const mm = gsap.matchMedia();
    if (document.documentElement.dataset.motion !== 'ready') entered();
    else {
      mm.add(MOTION_OK, () => {
        const targets = pick('.hero-backdrop, .hero-glow, .hero-word, [data-hero-enter], .hero-scene, .hero-detail-card, .hero-scene-caption');
        const tl = gsap.timeline({defaults: {ease: m.ease.emphasis}, onComplete: () => { entered(); gsap.set(targets, {clearProps: ENTRANCE_PROPS}); }});
        tl.to(pick('.hero-backdrop'), {scale: 1, duration: m.duration.long * 1.8, ease: m.ease.out}, 0)
          .to(pick('.hero-glow'), {opacity: 1, duration: m.duration.long * 1.4, ease: m.ease.out}, 0)
          .to(pick('.hero-word'), {y: 0, opacity: 1, duration: m.duration.reveal, stagger: m.stagger.standard}, 0.05)
          .to(pick('[data-hero-enter]'), {y: 0, opacity: 1, duration: m.duration.reveal, stagger: m.stagger.standard}, m.duration.transition)
          .to(pick('.hero-scene'), {y: 0, duration: m.duration.long, ease: m.ease.out}, m.duration.transition)
          .to(pick('.hero-detail-card'), {y: 0, scale: 1, opacity: 1, duration: m.duration.reveal, stagger: m.stagger.loose}, m.duration.reveal)
          .to(pick('.hero-scene-caption'), {y: 0, opacity: 1, duration: m.duration.transition}, m.duration.long);
        // موعد نهائي بالزمن الحقيقي: على جهاز مُجهد يكتمل الدخول ولا تبقى حالة البداية (animations/settle.ts).
        const cancelSettle = settleOnTime(tl);
        return () => { cancelSettle(); tl.kill(); };
      });
      // تقليل الحركة بعد ضبط العلم (تغيّر الإعداد أثناء التصفح): لا حالة بداية متبقية.
      mm.add('(prefers-reduced-motion: reduce)', entered);
    }
    mm.add(FINE_POINTER_DESKTOP, () => {
      if (!stage || !parallax) return;
      const tilt = {x: gsap.quickTo(stage, 'rotationX', {duration: 0.6, ease: m.ease.out}), y: gsap.quickTo(stage, 'rotationY', {duration: 0.6, ease: m.ease.out})};
      const shift = details.map(detail => ({x: gsap.quickTo(detail, 'x', {duration: 0.8, ease: m.ease.out}), y: gsap.quickTo(detail, 'y', {duration: 0.8, ease: m.ease.out})}));
      const move = contextSafe((event: PointerEvent) => {
        const box = section.getBoundingClientRect();
        const px = (event.clientX - box.left) / box.width - 0.5, py = (event.clientY - box.top) / box.height - 0.5;
        tilt.x(-py * TILT.x * 2);
        tilt.y(px * TILT.y * 2);
        shift.forEach((to, index) => { to.x(px * DRIFT[index] * 2); to.y(py * DRIFT[index] * 1.4); });
      });
      const reset = contextSafe(() => { tilt.x(0); tilt.y(0); shift.forEach(to => { to.x(0); to.y(0); }); });
      section.addEventListener('pointermove', move);
      section.addEventListener('pointerleave', reset);
      gsap.to(parallax, {y: -SCROLL_DRIFT, ease: 'none', scrollTrigger: {trigger: section, start: 'top top', end: 'bottom top', scrub: true}});
      return () => { section.removeEventListener('pointermove', move); section.removeEventListener('pointerleave', reset); };
    });
    return () => mm.revert();
  }, {scope: root});

  // كلمات العنوان عناصر منفصلة من الخادم (بين المسافات فقط، فلا تنفصل الحروف العربية)، فتتحرك دون إعادة بناء النص بعد التحميل.
  const words = heroCopy.title[lang].split(' ');
  return <section ref={root} data-active-service={slide.id} className="home-hero" aria-labelledby="home-hero-title">
    <img className="hero-backdrop" src={brand.heroBackground} width={1774} height={887} alt="" decoding="async"/>
    <span className="hero-glow" aria-hidden="true"/>
    <div className="container hero-grid">
      <div className="hero-copy">
        <div className="hero-partner" data-hero-enter="">
          <span className="hero-partner__dot" aria-hidden="true"/>
          <span>{t('شريكك في التحول الرقمي', 'Your partner in digital transformation')}</span>
        </div>
        <h1 id="home-hero-title" className="hero-title">
          {words.map((word, index) => <Fragment key={index}>{index > 0 && ' '}<span className="hero-word">{word}</span></Fragment>)}
        </h1>
        <div className="hero-services" data-hero-enter="">
          <span className="motion-rotating hero-rotating" data-motion="rotating-text">
            <span className="ds-visually-hidden">{heroServicesLabel(lang)}</span>
            <span className="motion-rotating__stack" aria-hidden="true">
              {heroSlides.map((item, index) => <span key={item.id} data-rotating-item="" data-active={index === activeIndex} data-service={item.id} className="motion-rotating__item">{item.text[lang]}</span>)}
            </span>
            {canMove && <button type="button" className="motion-rotating__toggle" onClick={() => setPaused(value => !value)} aria-label={paused ? t('تشغيل تبديل الخدمات', 'Play the services') : t('إيقاف تبديل الخدمات', 'Pause the services')} aria-pressed={paused}>
              {paused ? <Play size={14} aria-hidden="true"/> : <Pause size={14} aria-hidden="true"/>}
            </button>}
          </span>
        </div>
        <p className="hero-description" data-hero-enter="">{heroCopy.description[lang]}</p>
        <div className="hero-actions" data-hero-enter="">
          <Button to={heroCopy.primary.href}>{heroCopy.primary.label[lang]}</Button>
          <Button to={heroCopy.secondary.href} secondary>{heroCopy.secondary.label[lang]}</Button>
        </div>
      </div>
      <figure className="hero-scene" data-service={slide.id}>
        <div className="hero-parallax">
          <div className="hero-stage">
            <div className="hero-screen">
              <div className="hero-screen-bar" aria-hidden="true"><i/><i/><i/><span>{slide.text[lang]}</span></div>
              <img key={slide.id} className="hero-slide-image" src={heroShowcase.screen} {...HERO_IMAGE_SIZE} fetchPriority={activeIndex === 0 ? "high" : "auto"} decoding="async"
                alt={t('عرض ' + heroShowcase.name.ar, heroShowcase.name.en + ' showcase')}/>
            </div>
            {heroShowcase.details.map((src, index) => <div key={index} className={'hero-detail hero-detail--' + (index + 1)} aria-hidden="true">
              <div className="hero-detail-card"><img key={src} className="hero-slide-image" src={src} {...HERO_IMAGE_SIZE} alt="" loading="lazy" decoding="async"/></div>
            </div>)}
          </div>
        </div>
        <figcaption className="hero-scene-caption" data-kind={heroShowcase.kind.en}>
          <span>{heroShowcase.kind[lang]}</span>
          <strong>{heroShowcase.name[lang]}</strong>
          <span>{heroShowcase.sector[lang]}</span>
        </figcaption>
      </figure>
    </div>
  </section>;
}
