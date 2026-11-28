'use client';
// مسار الصفحة (المرحلة 08): للصفحات الفرعية فقط. النصوص والروابط تُمرَّر جاهزة بلغة الصفحة (href() يضيف ?lang).
// العنصر الأخير هو الصفحة الحالية (aria-current) دون رابط. الفاصل زخرفي ويتبع اتجاه اللغة من CSS.
import Link from 'next/link';

export type Crumb = {label: string; href?: string};

export function Breadcrumbs({items, label}: {items: Crumb[]; label: string}) {
  return <nav className="ds-breadcrumbs" aria-label={label}>
    <ol>
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return <li key={index}>
          {item.href && !last ? <Link href={item.href}>{item.label}</Link> : <span aria-current={last ? 'page' : undefined}>{item.label}</span>}
        </li>;
      })}
    </ol>
  </nav>;
}
