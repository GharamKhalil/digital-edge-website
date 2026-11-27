import {AlertCircle, CheckCircle2} from 'lucide-react';
import type {InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes} from 'react';
import {cx} from './cx';

// حقول النماذج. كل حقل له تسمية ظاهرة، ونص مساعد اختياري، ورسالة خطأ أو نجاح مرتبطة به (aria-describedby).
// `id` إلزامي وثابت عمدًا: المعرّفات المولدة تلقائيًا اختلفت بين الخادم والمتصفح في هذا المشروع سابقًا.
type FieldText = {id: string; label: ReactNode; hint?: ReactNode; error?: ReactNode; success?: ReactNode; requiredLabel?: string};

function describedBy({id, hint, error, success}: FieldText) {
  return [hint && `${id}-hint`, error && `${id}-error`, !error && success && `${id}-success`].filter(Boolean).join(' ') || undefined;
}

function FieldShell({id, label, hint, error, success, requiredLabel, required, children}: FieldText & {required?: boolean; children: ReactNode}) {
  return <div className="ds-field" data-state={error ? 'error' : success ? 'success' : undefined}>
    <label className="ds-label" htmlFor={id}>{label}{required && <span className="ds-required" aria-hidden="true">*</span>}{required && requiredLabel && <span className="ds-visually-hidden"> ({requiredLabel})</span>}</label>
    {hint && <p className="ds-hint" id={`${id}-hint`}>{hint}</p>}
    {children}
    {error && <p className="ds-message ds-message--error" id={`${id}-error`}><AlertCircle size={16} aria-hidden="true" />{error}</p>}
    {!error && success && <p className="ds-message ds-message--success" id={`${id}-success`}><CheckCircle2 size={16} aria-hidden="true" />{success}</p>}
  </div>;
}

export function Input({id, label, hint, error, success, requiredLabel, className, ...rest}: FieldText & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>) {
  return <FieldShell {...{id, label, hint, error, success, requiredLabel}} required={rest.required}>
    <input id={id} className={cx('ds-control', className)} aria-invalid={error ? true : undefined} aria-describedby={describedBy({id, label, hint, error, success})} {...rest} />
  </FieldShell>;
}

export function Textarea({id, label, hint, error, success, requiredLabel, className, ...rest}: FieldText & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>) {
  return <FieldShell {...{id, label, hint, error, success, requiredLabel}} required={rest.required}>
    <textarea id={id} className={cx('ds-control', className)} aria-invalid={error ? true : undefined} aria-describedby={describedBy({id, label, hint, error, success})} {...rest} />
  </FieldShell>;
}

export function Select({id, label, hint, error, success, requiredLabel, className, children, ...rest}: FieldText & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>) {
  return <FieldShell {...{id, label, hint, error, success, requiredLabel}} required={rest.required}>
    <select id={id} className={cx('ds-control', className)} aria-invalid={error ? true : undefined} aria-describedby={describedBy({id, label, hint, error, success})} {...rest}>{children}</select>
  </FieldShell>;
}

/** خانة اختيار داخل منطقة لمس لا تقل عن 44px. */
export function Checkbox({id, label, error, className, ...rest}: {id: string; label: ReactNode; error?: ReactNode} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'>) {
  return <div className="ds-field">
    <label className={cx('ds-check', className)} htmlFor={id}>
      <input id={id} type="checkbox" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} {...rest} /><span>{label}</span>
    </label>
    {error && <p className="ds-message ds-message--error" id={`${id}-error`}><AlertCircle size={16} aria-hidden="true" />{error}</p>}
  </div>;
}
