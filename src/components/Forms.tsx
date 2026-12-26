import type { FormEvent, InputHTMLAttributes } from 'react';

export type Errors = Record<string, string>;

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  hint?: string;
  errors?: Errors;
  optional?: boolean;
  /** Set to get a multi-line box. */
  rows?: number;
}

export function Field({ label, name, hint, errors, optional, rows, className = '', ...input }: FieldProps) {
  const error = errors?.[name];
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ') || undefined;
  const shared = { id: name, name, className: 'field', 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, 'aria-required': optional ? undefined : true };
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block font-medium">{label}{optional && <span className="font-normal"> (optional)</span>}</label>
      {rows ? <textarea {...shared} rows={rows} /> : <input type="text" {...shared} {...input} />}
      {hint && <p id={`${name}-hint`} className="mt-1 text-base">{hint}</p>}
      <ErrorText name={name} errors={errors} />
    </div>
  );
}

export function ErrorText({ name, errors }: { name: string; errors?: Errors }) {
  return errors?.[name] ? <p id={`${name}-error`} className="mt-1 text-base font-medium text-error">{errors[name]}</p> : null;
}

export function Choices({ legend, name, type, options, errors }: { legend: string; name: string; type: 'radio' | 'checkbox'; options: string[]; errors?: Errors }) {
  return (
    <fieldset aria-describedby={errors?.[name] ? `${name}-error` : undefined}>
      <legend className="mb-2 font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <label key={option} className="choice"><input type={type} name={name} value={option} />{option}</label>
        ))}
      </div>
      <ErrorText name={name} errors={errors} />
    </fieldset>
  );
}

const digits = (value: string) => value.replace(/\D/g, '');

/** (555) 555-5555 as you type. */
export function formatPhone(e: FormEvent<HTMLInputElement>) {
  const el = e.currentTarget, d = digits(el.value).replace(/^1/, '').slice(0, 10);
  if (el.selectionStart !== el.value.length) return;
  el.value = d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d;
}

/** MM/DD/YYYY as you type. */
export function formatDate(e: FormEvent<HTMLInputElement>) {
  const el = e.currentTarget, d = digits(el.value).slice(0, 8);
  if (el.selectionStart !== el.value.length) return;
  el.value = d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export const check = {
  filled: (message: string) => (value: string) => (value.trim() ? '' : message),
  phone: (value: string) => (digits(value).replace(/^1/, '').length === 10 ? '' : 'Enter a 10-digit US phone number.'),
  email: (value: string) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? '' : 'Enter an email address, like sam@example.com.'),
  birthday: (value: string) => {
    const [m, d, y] = value.split('/').map(Number);
    const date = new Date(y, m - 1, d);
    const real = /^\d{2}\/\d{2}\/\d{4}$/.test(value) && date.getMonth() === m - 1 && date.getDate() === d && y > 1900 && date < new Date();
    return real ? '' : 'Enter your date of birth as MM/DD/YYYY.';
  },
};

/** Runs the checks, moves focus to the first problem and returns what is wrong. */
export function validate(form: HTMLFormElement, rules: Record<string, (value: string) => string>): Errors {
  const data = new FormData(form);
  const errors: Errors = {};
  for (const [name, rule] of Object.entries(rules)) {
    const message = rule(String(data.get(name) ?? ''));
    if (message) errors[name] = message;
  }
  const first = Object.keys(errors)[0];
  if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  return errors;
}

/** Fills a form with made-up answers, so visitors can try it without typing their own. */
export function fillSample(form: HTMLFormElement | null, sample: Record<string, string | string[]>) {
  if (!form) return;
  for (const el of Array.from(form.elements)) {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) continue;
    const answer = sample[el.name];
    if (answer === undefined) continue;
    if (el instanceof HTMLInputElement && (el.type === 'radio' || el.type === 'checkbox')) el.checked = [answer].flat().includes(el.value);
    else el.value = String(answer);
  }
}
