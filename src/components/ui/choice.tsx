import type { ComponentProps } from 'react';
import { cn } from 'cn';
import { Checkbox as CheckboxPrimitive, RadioGroup as RadioGroupPrimitive } from 'radix-ui';

const box = 'relative grid size-5 shrink-0 place-items-center border-[1.5px] border-petrol bg-white text-white data-[state=checked]:bg-petrol';

/** shadcn/ui Checkbox and RadioGroup, styled for Fullbend. */
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root data-slot="checkbox" className={cn(box, 'rounded-[0.3125rem]', className)} {...props}>
      <CheckboxPrimitive.Indicator>
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8.5 L6.5 12 L13 4.5" /></svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('flex flex-wrap gap-2', className)} {...props} />;
}

export function RadioGroupItem({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn(box, 'rounded-full', className)} {...props}>
      <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-white" />
    </RadioGroupPrimitive.Item>
  );
}

/** A radio drawn as a round tile with its own text, for the 0 to 10 scale. */
export function RadioGroupTile({ className, children, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn('grid size-11 place-items-center rounded-full bg-salt font-medium tabular-nums transition-colors hover:bg-sage data-[state=checked]:bg-pink', className)} {...props}>
      {children}
    </RadioGroupPrimitive.Item>
  );
}
