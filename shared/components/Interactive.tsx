'use client';
import {ChevronDown, X} from 'lucide-react';
import {createContext, useCallback, useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode} from 'react';

// المكونات التفاعلية المشتركة. كلها تعمل بلوحة المفاتيح وتنظف مؤقتاتها ومستمعيها عند الإزالة.
// المعرّفات تُمرَّر صراحة (id) لتطابق الخادم والمتصفح.

/** نافذة حوارية بعنصر <dialog> الأصلي: يحبس التركيز، يُغلق بـ Escape، ويعيد التركيز لزر الفتح عند الإغلاق.
 * إعادة التركيز صريحة هنا لأن المتصفحات لا تتفق عليها (Safari لا يركّز الزر عند النقر عليه). */
export function Dialog({id, open, onClose, title, closeLabel, children, actions}:
  {id: string; open: boolean; onClose: () => void; title: ReactNode; closeLabel: string; children: ReactNode; actions?: ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) { opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; dialog.showModal(); }
    if (!open && dialog.open) dialog.close();
    if (!open && opener.current?.isConnected) { opener.current.focus(); opener.current = null; }
  }, [open]);
  return <dialog ref={ref} id={id} className="ds-dialog" aria-labelledby={`${id}-title`} onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="ds-dialog__header">
      <h2 id={`${id}-title`}>{title}</h2>
      <button type="button" className="ds-icon-btn" onClick={onClose} aria-label={closeLabel}><X size={20} aria-hidden="true" /></button>
    </div>
    <div className="ds-dialog__body">{children}</div>
    {actions && <div className="ds-dialog__actions">{actions}</div>}
  </dialog>;
}

export type AccordionItem = {id: string; title: ReactNode; content: ReactNode};
/** أكورديون بأزرار حقيقية (Enter/Space) وaria-expanded. multiple=false يُبقي عنصرًا واحدًا مفتوحًا. */
export function Accordion({items, multiple = false, defaultOpen = [], headingLevel: Heading = 'h3'}:
  {items: AccordionItem[]; multiple?: boolean; defaultOpen?: string[]; headingLevel?: 'h2' | 'h3' | 'h4'}) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const toggle = (id: string) => setOpen(current => current.includes(id) ? current.filter(x => x !== id) : multiple ? [...current, id] : [id]);
  return <div className="ds-accordion">{items.map(item => {
    const expanded = open.includes(item.id);
    return <div className="ds-accordion__item" key={item.id}>
      <Heading style={{margin: 0, fontSize: 'inherit'}}>
        <button type="button" className="ds-accordion__trigger" id={`${item.id}-trigger`} aria-expanded={expanded} aria-controls={`${item.id}-panel`} onClick={() => toggle(item.id)}>
          <span>{item.title}</span><ChevronDown size={20} aria-hidden="true" />
        </button>
      </Heading>
      <div className="ds-accordion__panel" id={`${item.id}-panel`} role="region" aria-labelledby={`${item.id}-trigger`} hidden={!expanded}>{item.content}</div>
    </div>;
  })}</div>;
}

export type TabItem = {id: string; label: ReactNode; content: ReactNode};
/** تبويبات وفق نمط WAI-ARIA: الأسهم تنقل بين التبويبات (معكوسة في العربية)، وHome/End للأول والأخير. */
export function Tabs({id, label, items, defaultTab}: {id: string; label: string; items: TabItem[]; defaultTab?: string}) {
  const [active, setActive] = useState(defaultTab ?? items[0]?.id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const step = {ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1}[event.key];
    const next = step !== undefined ? (index + step + items.length) % items.length : event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    setActive(items[next].id);
    refs.current[next]?.focus();
  };
  return <div className="ds-tabs">
    <div role="tablist" aria-label={label} className="ds-tabs__list">{items.map((item, index) =>
      <button key={item.id} ref={el => { refs.current[index] = el; }} type="button" role="tab" id={`${id}-${item.id}-tab`} className="ds-tabs__tab"
        aria-selected={active === item.id} aria-controls={`${id}-${item.id}-panel`} tabIndex={active === item.id ? 0 : -1}
        onClick={() => setActive(item.id)} onKeyDown={event => onKeyDown(event, index)}>{item.label}</button>)}
    </div>
    {items.map(item => <div key={item.id} role="tabpanel" id={`${id}-${item.id}-panel`} aria-labelledby={`${id}-${item.id}-tab`} className="ds-tabs__panel" tabIndex={0} hidden={active !== item.id}>{item.content}</div>)}
  </div>;
}

type Toast = {id: number; message: ReactNode; tone: 'info' | 'success' | 'error'};
const ToastContext = createContext<((message: ReactNode, tone?: Toast['tone']) => void) | null>(null);

/** مزوّد التنبيهات المؤقتة. الأخطاء تبقى حتى يغلقها المستخدم؛ غيرها يختفي بعد 6 ثوانٍ. */
export function ToastProvider({closeLabel, children}: {closeLabel: string; children: ReactNode}) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts(list => list.filter(toast => toast.id !== id));
  }, []);
  const show = useCallback((message: ReactNode, tone: Toast['tone'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(list => [...list.slice(-2), {id, message, tone}]);
    if (tone !== 'error') timers.current.set(id, setTimeout(() => dismiss(id), 6000));
  }, [dismiss]);
  useEffect(() => { const pending = timers.current; return () => { pending.forEach(clearTimeout); pending.clear(); }; }, []);
  return <ToastContext.Provider value={show}>
    {children}
    <div className="ds-toast-region" aria-live="polite" aria-relevant="additions">
      {toasts.map(toast => <div key={toast.id} className="ds-toast" data-tone={toast.tone} role={toast.tone === 'error' ? 'alert' : 'status'}>
        <p>{toast.message}</p>
        <button type="button" className="ds-icon-btn" onClick={() => dismiss(toast.id)} aria-label={closeLabel}><X size={18} aria-hidden="true" /></button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast must be used inside <ToastProvider>');
  return show;
}
