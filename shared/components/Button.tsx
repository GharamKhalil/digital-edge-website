import Link from 'next/link';
import type {AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode} from 'react';
import {cx} from './cx';

// الأزرار والروابط المشتركة. primary = الإجراء الرئيسي في القسم (زر واحد غالبًا)، secondary = إجراء ثانوي،
// ghost = إجراء خفيف داخل الواجهات، danger = حذف أو أرشفة. النص فوق البرتقالي كحلي دائمًا (تباين 5.5:1).
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Look = {variant?: ButtonVariant; size?: 'md' | 'sm'; icon?: ReactNode};

const classes = ({variant = 'primary', size = 'md'}: Look, className?: string) =>
  cx('ds-btn', `ds-btn--${variant}`, size === 'sm' && 'ds-btn--sm', className);

export function Button({variant, size, icon, loading = false, loadingLabel, children, className, disabled, type = 'button', ...rest}:
  Look & ButtonHTMLAttributes<HTMLButtonElement> & {loading?: boolean; loadingLabel?: string}) {
  return <button type={type} className={classes({variant, size}, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
    {loading ? <span className="ds-spinner" aria-hidden="true" /> : icon}
    <span>{children}</span>
    {loading && loadingLabel && <span className="ds-visually-hidden" role="status">{loadingLabel}</span>}
  </button>;
}

/** رابط بشكل زر. للروابط الداخلية مرّر رابطًا يحمل اللغة (href من useSite). */
export function ButtonLink({href, variant, size, icon, children, className, ...rest}: Look & {href: string} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  return <Link href={href} className={classes({variant, size}, className)} {...rest}>{icon}<span>{children}</span></Link>;
}

/** رابط نصي. الروابط الخارجية تفتح في تبويب جديد مع إعلان ذلك لقارئ الشاشة. */
export function TextLink({href, children, className, newTabLabel, ...rest}: {href: string; newTabLabel?: string} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const external = /^https?:\/\//.test(href);
  if (external) return <a href={href} className={cx('ds-link', className)} target="_blank" rel="noopener noreferrer" {...rest}>
    {children}{newTabLabel && <span className="ds-visually-hidden"> ({newTabLabel})</span>}
  </a>;
  return <Link href={href} className={cx('ds-link', className)} {...rest}>{children}</Link>;
}
