/*
 * Progress and StepSlide are adapted from the Stepper in React Bits (https://reactbits.dev),
 * Copyright (c) 2026 David Haz, MIT + Commons Clause. See licenses/react-bits.md.
 * Kept: steps you can click back to, and content that slides the way you are going.
 * Changed: Motion instead of hand-written animation, a thin line instead of circles, no frame or footer.
 */
import { useState, type ReactNode } from 'react';
import { AnimatePresence, domAnimation, LazyMotion, MotionConfig, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { Button } from '../../components/ui/button.tsx';

export const STEPS = ['Service', 'Practitioner', 'Time', 'Your details'];

/** Loads only the parts of Motion used here, and drops movement when the visitor prefers less. */
export function Calm({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion>;
}

/** `first` is the earliest step the visitor may go back to. */
export function Progress({ step, first, goTo }: { step: number; first: number; goTo: (step: number) => void }) {
  return (
    <nav aria-label="Booking steps">
      <div className="flex min-h-11 items-center justify-between sm:hidden">
        <p>Step {step + 1} of 4: {STEPS[step]}</p>
        {step > first && <Button type="button" variant="link" onClick={() => goTo(step - 1)}>Back</Button>}
      </div>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-sage">
        <m.div className="h-full rounded-full bg-petrol" initial={false} animate={{ x: `${(step + 1) * 25 - 100}%` }} transition={{ type: 'spring', duration: 0.6, bounce: 0 }} />
      </div>
      <ol className="mt-1 hidden grid-cols-4 sm:grid">
        {STEPS.map((name, i) => (
          <li key={name} aria-current={i === step ? 'step' : undefined} className="flex min-h-11 items-center justify-end pr-3">
            {i < step && i >= first
              ? <Button type="button" variant="link" className="font-normal" onClick={() => goTo(i)}>{name}</Button>
              : <span className={i === step ? 'font-semibold' : ''}>{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const slide = {
  enter: (direction: number) => ({ opacity: 0, x: 16 * direction }),
  center: { opacity: 1, x: 0 },
  leave: (direction: number) => ({ opacity: 0, x: -16 * direction }),
};

export function StepSlide({ step, children }: { step: number; children: ReactNode }) {
  const [at, setAt] = useState({ step, direction: 1 });
  if (at.step !== step) setAt({ step, direction: step > at.step ? 1 : -1 });
  return (
    <AnimatePresence mode="wait" initial={false} custom={at.direction}>
      <m.div key={step} custom={at.direction} variants={slide} initial="enter" animate="center" exit="leave" transition={{ duration: 0.16, ease: 'easeOut' }}>
        {children}
      </m.div>
    </AnimatePresence>
  );
}

/** The confirmed time, with a strip of tape laid under it from left to right. */
export function TapedOn({ children }: { children: ReactNode }) {
  const still = useReducedMotion();
  return (
    <p className="mt-7 inline-block font-serif text-3xl leading-tight sm:text-4xl">
      {children}
      <m.span aria-hidden="true" className="mt-3 block h-1.5 origin-left rounded-full bg-pink"
        initial={still ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} />
    </p>
  );
}
