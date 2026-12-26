import type { ComponentProps } from 'react';
import { cn } from 'cn';
import { DayPicker } from 'react-day-picker';
import { buttonVariants } from './button.tsx';

/** shadcn/ui Calendar (React DayPicker). Open days are white tape ends; the chosen one turns pink. */
export function Calendar({ className, classNames, ...props }: ComponentProps<typeof DayPicker>) {
  const arrow = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'bg-white aria-disabled:opacity-35');
  return (
    <DayPicker
      className={cn('w-full', className)}
      classNames={{
        months: 'relative',
        nav: 'absolute right-0 top-0 flex gap-2',
        button_previous: arrow,
        button_next: arrow,
        month_caption: 'flex h-11 items-center',
        caption_label: 'font-display text-xl font-semibold',
        month_grid: 'mt-4 w-full table-fixed border-separate border-spacing-1 -mx-1',
        weekday: 'pb-1 text-sm font-normal',
        day: 'p-0 text-center',
        day_button: 'mx-auto grid aspect-square w-full max-w-14 place-items-center rounded-full bg-white font-display text-lg font-semibold transition-colors hover:bg-sky',
        selected: '[&>button]:bg-pink [&>button]:hover:bg-pink',
        today: 'underline decoration-[3px] underline-offset-4',
        disabled: '[&>button]:bg-transparent [&>button]:font-normal [&>button]:text-faded [&>button]:hover:bg-transparent',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => (
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={orientation === 'left' ? 'M15 5 L8 12 L15 19' : 'M9 5 L16 12 L9 19'} />
          </svg>
        ),
      }}
      {...props}
    />
  );
}
