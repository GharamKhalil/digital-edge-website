'use client';
import {Pause, Play} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {SplitText} from 'gsap/SplitText';
import {ensureGsap, gsap, MOTION_OK, useGSAP} from './gsap';
import {motionTokens as m} from './motion-tokens';
import {isBelowRevealPoint, useMountedOnClient} from './use-motion';

/**
 * كشف نص بالأسطر أو بالكلمات الكاملة فقط. لا تقسيم إلى حروف أبدًا: العربية متصلة، والكلمة تبقى وحدة واحدة.
 * يبقى النص الحقيقي مقروءًا لقارئ الشاشة (SplitText aria: 'auto'). trigger='scroll' يكشف عند الوصول إليه،
 * و'mount' عند ظهوره بعد تنقل داخل الموقع. عند التحميل الأول يبقى النص الظاهر كما هو دون إخفاء.
 */
export function TextReveal({as = 'p', text, split = 'lines', trigger = 'scroll', className, id}:
  {as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'; text: string; split?: 'lines' | 'words'; trigger?: 'scroll' | 'mount'; className?: string; id?: string}) {
  const ref = useRef<HTMLElement>(null);
  const mountedOnClient = useMountedOnClient();
  useGSAP(() => {
    ensureGsap(ScrollTrigger, SplitText);
    const element = ref.current;
    if (!element) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const below = isBelowRevealPoint(element);
      if (!(below || mountedOnClient)) return;
      SplitText.create(element, {
        type: split, mask: split === 'lines' ? 'lines' : undefined, aria: 'auto', autoSplit: true,
        onSplit(self) {
          const parts = split === 'lines' ? self.lines : self.words;
          const from = split === 'lines' ? {yPercent: 105} : {autoAlpha: 0, y: '0.5em'};
          const tween = gsap.from(parts, {...from, duration: split === 'lines' ? m.duration.reveal : m.duration.transition, stagger: split === 'lines' ? m.stagger.loose : m.stagger.tight, ease: m.ease.out, paused: below && trigger === 'scroll'});
          if (below && trigger === 'scroll') ScrollTrigger.create({trigger: element, start: m.revealStart, once: true, onEnter: () => tween.play()});
          return tween;
        },
      });
    });
    return () => mm.revert();
  }, {scope: ref, dependencies: [text, split, trigger], revertOnUpdate: true});
  const Tag = as;
  return <Tag ref={ref as never} className={className} id={id} data-motion="text-reveal">{text}</Tag>;
}

/**
 * نص دوّار في سطر ثابت الأبعاد: كل العبارات في خلية الشبكة نفسها، فيأخذ السطر مقاس أطولها ولا يقفز التخطيط.
 * قارئ الشاشة يقرأ جملة ثابتة واحدة (srLabel) بدل الإعلان عن كل تبديل. زر الإيقاف إلزامي لحركة تتجاوز 5 ثوانٍ (WCAG 2.2.2).
 * مع تقليل الحركة تظهر العبارة الأولى ثابتة.
 */
export function RotatingText({items, srLabel, pauseLabel, playLabel, interval = m.rotateInterval, className}:
  {items: string[]; srLabel: string; pauseLabel: string; playLabel: string; interval?: number; className?: string}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [canMove, setCanMove] = useState(false);
  const previous = useRef(0);

  useEffect(() => {
    const query = window.matchMedia(MOTION_OK);
    const update = () => setCanMove(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!canMove || paused || items.length < 2) return;
    let timer = window.setInterval(() => { if (!document.hidden) setIndex(current => (current + 1) % items.length); }, interval);
    const onVisibility = () => { window.clearInterval(timer); if (!document.hidden) timer = window.setInterval(() => setIndex(current => (current + 1) % items.length), interval); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisibility); };
  }, [canMove, paused, interval, items.length]);

  useGSAP(() => {
    ensureGsap();
    const words = ref.current?.querySelectorAll<HTMLElement>('[data-rotating-item]');
    if (!words || previous.current === index) return;
    const from = words[previous.current], to = words[index];
    previous.current = index;
    gsap.timeline({defaults: {duration: m.duration.transition, ease: m.ease.out}})
      .to(from, {yPercent: -100, autoAlpha: 0}, 0)
      .fromTo(to, {yPercent: 100, autoAlpha: 0}, {yPercent: 0, autoAlpha: 1}, 0);
  }, {scope: ref, dependencies: [index]});

  return <span className={'motion-rotating' + (className ? ' ' + className : '')} data-motion="rotating-text">
    <span className="ds-visually-hidden">{srLabel}</span>
    <span ref={ref} className="motion-rotating__stack" aria-hidden="true">
      {items.map((item, i) => <span key={item} data-rotating-item="" className="motion-rotating__item" style={i === 0 ? undefined : {visibility: 'hidden', opacity: 0}}>{item}</span>)}
    </span>
    {canMove && items.length > 1 && <button type="button" className="motion-rotating__toggle" onClick={() => setPaused(value => !value)} aria-label={paused ? playLabel : pauseLabel} aria-pressed={paused}>
      {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
    </button>}
  </span>;
}

