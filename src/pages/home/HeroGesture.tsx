import type { ReactNode } from 'react';
import { LegHero } from '../../components/LegHero.tsx';

/** Direction B: a therapist's hands on a bent knee, next to the same bend you can measure. */
export function HeroGesture({ actions, next }: { actions: ReactNode; next: ReactNode }) {
  return (
    <section className="pt-8 sm:pt-12 lg:pt-8">
      <div className="wrap grid gap-x-16 lg:grid-cols-[1.35fr_1fr] lg:items-end">
        <h1 tabIndex={-1} className="hero-title">Get back the movement you stopped trusting</h1>
        <div className="mt-6 lg:mt-0">
          <p className="max-w-lg text-lg">Physical therapy in Austin for knees, backs and shoulders. You see the same therapist every visit.</p>
          {actions}
          {next}
        </div>
      </div>
      <div className="mt-9 flex flex-col-reverse lg:grid lg:grid-cols-[1.45fr_1fr]">
        <picture>
          <source media="(min-width: 1024px)" srcSet="/photos/hands-wide.webp" width={1500} height={762} />
          <img src="/photos/hands-tall.webp" width={900} height={760} fetchPriority="high" alt="A therapist holding a patient's bent knee during treatment" className="h-full w-full object-cover lg:h-[27rem]" />
        </picture>
        <div className="flex items-center justify-center bg-sage px-5 py-4 lg:h-[27rem] lg:py-2">
          <LegHero className="max-w-[24rem] lg:max-w-[22.5rem]" />
        </div>
      </div>
    </section>
  );
}