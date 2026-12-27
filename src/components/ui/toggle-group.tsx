import type { ComponentProps } from 'react';
import { cn } from 'cn';
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';

/** shadcn/ui ToggleGroup, used as the time picker. Taken times are crossed out. */
export function ToggleGroup({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" className={className} {...props} />;
}

export function ToggleGroupItem({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        'min-h-12 w-full whitespace-nowrap rounded-full bg-white font-semibold tabular-nums transition-colors hover:bg-sage data-[state=on]:bg-pink',
        'disabled:bg-[#d7dfd6] disabled:font-normal disabled:text-faded disabled:line-through',
        className,
      )}
      {...props}
    />
  );
}
