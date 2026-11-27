import Link from 'next/link';
import type {ReactNode} from 'react';
import {cx} from './cx';

// مكونات العرض: شارة، بطاقة، عنوان قسم، هيكل تحميل، حالة فارغة. لا تحمل نصوصًا ثابتة؛ النص من المستدعي بلغته.

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'error';
/** شارة قصيرة لنوع العمل أو حالته. لا تعتمد على اللون وحده: النص يحمل المعنى. */
export function Badge({tone = 'neutral', icon, children}: {tone?: BadgeTone; icon?: ReactNode; children: ReactNode}) {
  return <span className={`ds-badge ds-badge--${tone}`}>{icon}{children}</span>;
}

/** بطاقة. عند تمرير href يصبح العنوان رابطًا يغطي البطاقة كلها، مع بقاء رابط واحد لقارئ الشاشة. */
export function Card({title, href, eyebrow, media, children, footer, headingLevel: Heading = 'h3', className}:
  {title: ReactNode; href?: string; eyebrow?: ReactNode; media?: ReactNode; children?: ReactNode; footer?: ReactNode; headingLevel?: 'h2' | 'h3' | 'h4'; className?: string}) {
  return <article className={cx('ds-card', className)}>
    {media && <div className="ds-card__media">{media}</div>}
    {eyebrow && <p className="ds-eyebrow">{eyebrow}</p>}
    <Heading className="ds-card__title">{href ? <Link href={href}>{title}</Link> : title}</Heading>
    {children}
    {footer && <div className="ds-card__footer">{footer}</div>}
  </article>;
}

/** عنوان قسم: تمهيد قصير، عنوان، ووصف اختياري. استخدم h2 داخل الصفحات؛ h1 واحد فقط لكل صفحة. */
export function SectionHeading({eyebrow, title, description, level: Heading = 'h2', align = 'start', id}:
  {eyebrow?: ReactNode; title: ReactNode; description?: ReactNode; level?: 'h1' | 'h2' | 'h3'; align?: 'start' | 'center'; id?: string}) {
  return <header className="ds-section-heading" data-align={align}>
    {eyebrow && <p className="ds-eyebrow">{eyebrow}</p>}
    <Heading id={id} className={Heading === 'h1' ? 'ds-h1' : Heading === 'h2' ? 'ds-h2' : 'ds-h3'}>{title}</Heading>
    {description && <p>{description}</p>}
  </header>;
}

/** هيكل تحميل مخفي عن قارئ الشاشة؛ أعلن التحميل بنص مرافق (مثل aria-busy على الحاوية). */
export function Skeleton({width = '100%', height = '1rem', radius, className}: {width?: string; height?: string; radius?: string; className?: string}) {
  return <span aria-hidden="true" className={cx('ds-skeleton', className)} style={{inlineSize: width, blockSize: height, borderRadius: radius}} />;
}
export function SkeletonText({lines = 3}: {lines?: number}) {
  return <span aria-hidden="true" style={{display: 'block'}}>{Array.from({length: lines}, (_, i) => <span key={i} className="ds-skeleton ds-skeleton--text" style={{inlineSize: i === lines - 1 ? '60%' : '100%'}} />)}</span>;
}

/** حالة فارغة: لا أعمال منشورة، لا نتائج بحث، أو محتوى قيد التجهيز. لا تعرض محتوى مختلقًا بدلها. */
export function EmptyState({icon, title, description, action, headingLevel: Heading = 'h3'}:
  {icon?: ReactNode; title: ReactNode; description?: ReactNode; action?: ReactNode; headingLevel?: 'h2' | 'h3'}) {
  return <div className="ds-empty" role="status">
    {icon}<Heading>{title}</Heading>{description && <p>{description}</p>}{action}
  </div>;
}
