import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';

/** shadcn/ui Button in Fullbend's tape style. The looks live in styles.css, shared with plain links.
 *  No class merging here or in Tabs and Slider: it costs 25 KB, and these load on the homepage. */
export const buttonVariants = cva('', {
  variants: {
    variant: {
      default: 'btn',
      pink: 'btn btn-pink',
      outline: 'btn btn-line',
      link: 'link min-h-11',
      row: 'flex w-full items-center gap-5 bg-white p-4 text-left transition-colors hover:bg-pink sm:px-6',
      ghost: 'inline-grid place-items-center rounded-full transition-colors hover:bg-sky disabled:opacity-35 disabled:hover:bg-transparent',
    },
    size: { default: '', sm: 'btn-small', icon: 'size-11 shrink-0' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

export function Button({ className, variant, size, asChild = false, ...props }: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp data-slot="button" className={buttonVariants({ variant, size, className })} {...props} />;
}
