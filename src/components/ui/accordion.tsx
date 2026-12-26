import type { ComponentProps } from 'react';
import { cn } from 'cn';
import { Accordion as AccordionPrimitive } from 'radix-ui';

/** shadcn/ui Accordion. The marker is a bit of tape that turns when the answer opens. */
export function Accordion({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" className={cn('divide-y-2 divide-salt', className)} {...props} />;
}

export const AccordionItem = AccordionPrimitive.Item;

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header asChild>
      <h2 className="!text-xl !leading-snug">
        <AccordionPrimitive.Trigger data-slot="accordion-trigger" className={cn('group flex w-full items-center justify-between gap-6 py-5 text-left', className)} {...props}>
          {children}
          <span aria-hidden="true" className="h-2 w-6 shrink-0 rounded-full bg-sky transition-[rotate,background-color] duration-200 group-data-[state=open]:rotate-90 group-data-[state=open]:bg-pink" />
        </AccordionPrimitive.Trigger>
      </h2>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up" {...props}>
      <div className={cn('max-w-2xl pb-7', className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
