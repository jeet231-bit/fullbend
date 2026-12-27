import type { ComponentProps } from 'react';
import { cn } from 'cn';
import { Accordion as AccordionPrimitive } from 'radix-ui';

/** shadcn/ui Accordion. The marker is a bit of tape that turns when the answer opens. */
export function Accordion({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" className={cn('divide-y divide-petrol/20', className)} {...props} />;
}

export const AccordionItem = AccordionPrimitive.Item;

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header asChild>
      <h2 className="!font-sans !text-xl !font-semibold !leading-snug !tracking-normal">
        <AccordionPrimitive.Trigger data-slot="accordion-trigger" className={cn('group flex w-full items-center justify-between gap-6 py-5 text-left', className)} {...props}>
          {children}
          <span aria-hidden="true" className="h-1.5 w-5 shrink-0 rounded-full bg-sage transition-[rotate,background-color] duration-200 group-data-[state=open]:rotate-90 group-data-[state=open]:bg-pink" />
        </AccordionPrimitive.Trigger>
      </h2>
    </AccordionPrimitive.Header>
  );
}

/** `still` is for an answer that is open when the page arrives: it must not play its opening move before the page is ready. */
export function AccordionContent({ className, children, still, ...props }: ComponentProps<typeof AccordionPrimitive.Content> & { still?: boolean }) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className={cn('overflow-hidden data-[state=closed]:animate-accordion-up', !still && 'data-[state=open]:animate-accordion-down')} {...props}>
      <div className={cn('max-w-2xl pb-7', className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
