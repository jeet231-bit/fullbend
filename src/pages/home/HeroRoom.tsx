import type { ReactNode } from 'react';
import { LegHero } from '../../components/LegHero.tsx';

/** Direction A: the knee stands in the treatment room. */
export function HeroRoom({ actions, next }: { actions: ReactNode; next: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden">
      <picture>
        <source media="(min-width: 1024px)" srcSet="/photos/room-wide.webp" width={1800} height={1125} />
        <img src="/photos/room-tall.webp" alt="" width={900} height={1000} fetchPriority="high"
          className="absolute inset-x-0 bottom-0 -z-10 h-[29rem] w-full object-cover [mask-image:linear-gradient(transparent,#000_35%)] lg:inset-0 lg:h-full lg:[mask-image:linear-gradient(90deg,transparent_34%,#000_64%)]" />
      </picture>
      <div className="wrap grid items-center gap-4 pb-6 pt-8 sm:pt-12 lg:min-h-[37rem] lg:grid-cols-[1fr_1fr] lg:py-4">
        <div>
          <h1 tabIndex={-1} className="hero-title">Get back the movement you stopped trusting</h1>
          <p className="mt-6 max-w-lg text-lg">Physical therapy in Austin for knees, backs and shoulders. You see the same therapist every visit, and you leave knowing exactly what to do next.</p>
          {actions}
          {next}
        </div>
        <LegHero className="max-w-[33rem]" />
      </div>
    </section>
  );
}