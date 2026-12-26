import { createContext, useContext, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { Checkbox, RadioGroup, RadioGroupItem, RadioGroupTile } from './ui/choice.tsx';
import { Field, FieldDescription, FieldError, FieldLegend, FieldSet, Input, Label, Textarea } from './ui/field.tsx';

type Answers = Record<string, string | string[]>;
type Rules = Record<string, (value: string) => string>;

const FormState = createContext<{ errors: Record<string, string>; answers: Answers }>({ errors: {}, answers: {} });
export const FormProvider = FormState.Provider;

/** Checks a form on submit, moves focus to the first problem, and can fill it with sample answers. */
export function useForm(rules: Rules, onValid: (data: FormData) => void) {
  const ref = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Fields read their starting value from here; a new key makes them start again.
  const [filled, setFilled] = useState<{ key: number; answers: Answers }>({ key: 0, answers: {} });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found: Record<string, string> = {};
    for (const [name, rule] of Object.entries(rules)) {
      const message = rule(String(data.get(name) ?? ''));
      if (message) found[name] = message;
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) ref.current?.querySelector<HTMLElement>(`[data-field="${first}"] :is(button, input, textarea)`)?.focus();
    else onValid(data);
  };

  return {
    errors,
    state: { errors, answers: filled.answers },
    formKey: filled.key,
    props: { ref, noValidate: true, onSubmit },
    fill: (answers: Answers) => { setErrors({}); setFilled(f => ({ key: f.key + 1, answers })); },
  };
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  hint?: string;
  optional?: boolean;
  /** Set to get a multi-line box. */
  rows?: number;
}

export function TextField({ label, name, hint, optional, rows, className, ...input }: TextFieldProps) {
  const { errors, answers } = useContext(FormState);
  const error = errors[name];
  const shared = {
    id: name, name, defaultValue: answers[name] as string | undefined,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ') || undefined,
    'aria-required': optional ? undefined : true,
  };
  return (
    <Field data-field={name} className={className}>
      <Label htmlFor={name}>{label}{optional && <span className="font-normal"> (optional)</span>}</Label>
      {rows ? <Textarea {...shared} rows={rows} /> : <Input type="text" {...shared} {...input} />}
      {hint && <FieldDescription id={`${name}-hint`}>{hint}</FieldDescription>}
      <FieldError id={`${name}-error`}>{error}</FieldError>
    </Field>
  );
}

interface ChoicesProps { legend: string; name: string; options: string[]; many?: boolean; className?: string }

/** Radios, or checkboxes when `many` is set. */
export function Choices({ legend, name, options, many, className }: ChoicesProps) {
  const { errors, answers } = useContext(FormState);
  const described = errors[name] ? `${name}-error` : undefined;
  const id = (option: string) => `${name}-${options.indexOf(option)}`;
  return (
    <FieldSet data-field={name} className={className} aria-describedby={described}>
      <FieldLegend id={`${name}-legend`}>{legend}</FieldLegend>
      {many ? (
        <div className="flex flex-wrap gap-2">
          {options.map(o => <label key={o} htmlFor={id(o)} className="choice"><Checkbox id={id(o)} name={name} value={o} defaultChecked={[answers[name]].flat().includes(o)} />{o}</label>)}
        </div>
      ) : (
        <RadioGroup name={name} defaultValue={answers[name] as string | undefined} aria-labelledby={`${name}-legend`}>
          {options.map(o => <label key={o} htmlFor={id(o)} className="choice"><RadioGroupItem id={id(o)} value={o} />{o}</label>)}
        </RadioGroup>
      )}
      <FieldError id={`${name}-error`}>{errors[name]}</FieldError>
    </FieldSet>
  );
}

export function Scale({ legend, name, hint, className }: { legend: string; name: string; hint: string; className?: string }) {
  const { errors, answers } = useContext(FormState);
  return (
    <FieldSet data-field={name} className={className} aria-describedby={errors[name] ? `${name}-hint ${name}-error` : `${name}-hint`}>
      <FieldLegend id={`${name}-legend`}>{legend}</FieldLegend>
      <RadioGroup name={name} defaultValue={answers[name] as string | undefined} aria-labelledby={`${name}-legend`} className="max-w-xl gap-1.5">
        {Array.from({ length: 11 }, (_, n) => <RadioGroupTile key={n} value={String(n)}>{n}</RadioGroupTile>)}
      </RadioGroup>
      <FieldDescription id={`${name}-hint`} className="mt-2">{hint}</FieldDescription>
      <FieldError id={`${name}-error`}>{errors[name]}</FieldError>
    </FieldSet>
  );
}

export function Agree({ name, children, className }: { name: string; children: string; className?: string }) {
  const { errors, answers } = useContext(FormState);
  return (
    <Field data-field={name} className={className}>
      <label htmlFor={name} className="flex max-w-xl items-start gap-3">
        <Checkbox id={name} name={name} value="yes" defaultChecked={answers[name] === 'yes'} className="mt-1" aria-required aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${name}-error` : undefined} />
        <span>{children}</span>
      </label>
      <FieldError id={`${name}-error`}>{errors[name]}</FieldError>
    </Field>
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
