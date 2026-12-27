import type { ReactNode } from 'react';
import { LegHero } from '../../components/LegHero.tsx';

/** The knee stands in the treatment room. The photo is a small, soft backdrop that loads after the text. */
export function HeroRoom({ actions, next }: { actions: ReactNode; next: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden">
      <picture>
        <source media="(min-width: 1024px)" srcSet="/photos/room-wide.webp" width={1200} height={750} />
        <img src="/photos/room-tall.webp" alt="" width={220} height={245} loading="lazy" fetchPriority="low" decoding="async"
          className="absolute inset-x-0 bottom-0 -z-20 h-[29rem] w-full object-cover lg:inset-0 lg:h-full" />
      </picture>
      <div aria-hidden="true" className="hero-veil absolute inset-x-0 bottom-0 -z-10 h-[29.1rem] lg:inset-0 lg:h-full" />
      <div className="wrap grid items-center gap-4 pb-6 pt-8 sm:pt-12 lg:min-h-[37rem] lg:grid-cols-2 lg:py-4">
        <div>
          <h1 tabIndex={-1}>Get back the movement you stopped trusting</h1>
          <p className="mt-6 max-w-lg text-lg">Physical therapy in Austin for knees, backs and shoulders. You see the same therapist every visit, and you leave knowing exactly what to do next.</p>
          {actions}
          {next}
        </div>
        <LegHero />
      </div>
    </section>
  );
}
