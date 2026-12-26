import type { ComponentProps } from 'react';
import { cn } from 'cn';
import { Label as LabelPrimitive } from 'radix-ui';

/** shadcn/ui Input, Textarea, Label and Field parts, styled for Fullbend. */
export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input data-slot="input" className={cn('field', className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea data-slot="textarea" className={cn('field', className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<typeof LabelPrimitive.Root>) {
  return <LabelPrimitive.Root data-slot="label" className={cn('mb-1.5 block font-medium', className)} {...props} />;
}

export function Field({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field" className={className} {...props} />;
}

export function FieldSet({ className, ...props }: ComponentProps<'fieldset'>) {
  return <fieldset data-slot="field-set" className={className} {...props} />;
}

export function FieldLegend({ className, ...props }: ComponentProps<'legend'>) {
  return <legend data-slot="field-legend" className={cn('mb-2 font-medium', className)} {...props} />;
}

export function FieldDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="field-description" className={cn('mt-1 text-base', className)} {...props} />;
}

export function FieldError({ className, children, ...props }: ComponentProps<'p'>) {
  return children ? <p data-slot="field-error" className={cn('mt-1 text-base font-medium text-error', className)} {...props}>{children}</p> : null;
}
