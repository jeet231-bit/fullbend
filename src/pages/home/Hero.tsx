import type { ReactNode } from 'react';

/** One real photo: under the words on phones, behind them on wide screens, where its left half is plain wall. */
export function Hero({ children }: { children: ReactNode }) {
  return (
    <section className="relative isolate">
      <div className="wrap flex items-center pb-9 pt-8 sm:pt-12 lg:min-h-[39rem] lg:py-12">
        <div className="lg:max-w-[36rem]">
          <h1 tabIndex={-1}>Get back the movement you stopped trusting</h1>
          <p className="mt-6 max-w-lg text-lg">Physical therapy in Austin for knees, backs and shoulders. You see the same therapist every visit, and you leave knowing exactly what to do next.</p>
          {children}
        </div>
      </div>
      <picture>
        <source media="(min-width: 1024px)" srcSet="/photos/hero.webp" width={2000} height={807} />
        <img src="/photos/hero-small.webp" width={750} height={574} fetchPriority="high" alt="A therapist's hands around a patient's bent knee"
          className="w-full lg:absolute lg:inset-0 lg:-z-10 lg:h-full lg:object-cover lg:object-right" />
      </picture>
    </section>
  );
}
