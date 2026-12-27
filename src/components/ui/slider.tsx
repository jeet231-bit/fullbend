import type { ComponentProps } from 'react';
import { Slider as SliderPrimitive } from 'radix-ui';

/** shadcn/ui Slider with one thumb: a thin petrol line and handle. */
export function Slider({ className, thumb, ...props }: ComponentProps<typeof SliderPrimitive.Root> & { thumb?: ComponentProps<typeof SliderPrimitive.Thumb> }) {
  return (
    <SliderPrimitive.Root data-slot="slider" className={`relative flex h-11 w-full touch-none select-none items-center ${className ?? ''}`} {...props}>
      <SliderPrimitive.Track data-slot="slider-track" className="relative h-1.5 grow overflow-hidden rounded-full bg-petrol/25">
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full rounded-full bg-petrol" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb data-slot="slider-thumb" className="block size-7 cursor-ew-resize rounded-full bg-petrol" {...thumb} />
    </SliderPrimitive.Root>
  );
}
