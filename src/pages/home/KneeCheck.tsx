import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { kneeCheck, practitionerById, serviceById } from '../../content.ts';
import { MAX_BEND, START_BEND } from '../../lib/bend.ts';
import type { Leg } from '../../lib/leg.ts';

const loadSlider = () => import('../../components/ui/slider.tsx').then(m => ({ default: m.Slider }));
const Slider = lazy(loadSlider);

/**
 * A rough self-check: bend the knee to where it starts to hurt. It moves only when the visitor moves
 * it. Nothing is downloaded until it is near the screen, and the slider works even without WebGL.
 */
export function KneeCheck() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const leg = useRef<Leg | null>(null);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const now = useRef(START_BEND);
  const [near, setNear] = useState(false);
  const [live, setLive] = useState(false);
  const [angle, setAngle] = useState(START_BEND);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    let gone = false;
    const start = async () => {
      setNear(true);
      const { createLeg } = await import('../../lib/leg.ts');
      const el = canvas.current;
      if (gone || !el) return;
      el.width = el.height = Math.min(800, Math.round(el.clientWidth * Math.min(devicePixelRatio, 2)));
      const made = await createLeg(el);
      if (gone) made?.destroy();
      if (gone || !made) return;
      leg.current = made;
      made.draw(now.current);
      setLive(true);
    };
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      void start();
    }, { rootMargin: '200px' });
    watch.observe(box.current!);
    return () => {
      gone = true;
      watch.disconnect();
      leg.current?.destroy();
      leg.current = null;
    };
  }, []);

  const show = (degrees: number) => {
    now.current = Math.min(MAX_BEND, Math.max(0, Math.round(degrees)));
    leg.current?.draw(now.current);
    setAngle(now.current);
    setAnswered(true);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!live) return;
    drag.current = { x: e.clientX, from: angle };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  // The foot swings left as the knee bends, so dragging left bends it.
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current && e.clientX !== drag.current.x) show(drag.current.from - ((e.clientX - drag.current.x) / e.currentTarget.clientWidth) * 200);
  };
  const up = () => { drag.current = null; };

  const low = angle < kneeCheck.limit;
  const service = serviceById(kneeCheck.service)!, person = practitionerById(kneeCheck.who)!;
  return (
    <div ref={box} className="grid bg-white p-5 sm:p-7 lg:grid-cols-[16rem_1fr] lg:gap-x-12">
      <h3 id="knee-check" className="lg:col-start-2">{kneeCheck.title}</h3>
      <div className="lg:col-start-1 lg:row-span-3 lg:row-start-1">
        <div className={`relative mx-auto mt-2 lg:mt-0 aspect-square w-full max-w-[17rem] touch-pan-y select-none ${live ? 'cursor-ew-resize' : ''}`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <img src="/leg-640.webp" srcSet="/leg-320.webp 320w, /leg-640.webp 640w" sizes="17rem" width={640} height={640} loading="lazy" draggable={false}
            alt="A model of a leg with tape around the kneecap and an angle dial behind it" className={`absolute inset-0 size-full ${live ? 'invisible' : ''}`} />
          <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full ${live ? '' : 'invisible'}`} />
          <p aria-hidden="true" className="absolute right-0 top-1 font-serif text-4xl leading-none">{angle}°</p>
        </div>
        <div className="flex h-11 items-center">
          {near && (
            <Suspense>
              <Slider min={0} max={MAX_BEND} value={[angle]} onValueChange={([next]) => show(next)}
                thumb={{ 'aria-labelledby': 'knee-check', 'aria-valuetext': `${angle} degrees` }} />
            </Suspense>
          )}
        </div>
      </div>
      {/* Room for the longest answer, so the page below stays put. */}
      <div aria-live="polite" className="mt-3 min-h-[13.5rem] sm:min-h-[10rem] lg:col-start-2">
        {!answered ? <p>{kneeCheck.how}</p> : low ? (
          <>
            <p className="font-semibold">{kneeCheck.low.title}</p>
            <p className="mt-1">{kneeCheck.low.text}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-3">
              <span>Knee assessment with {person.first}<br />{service.minutes} minutes, ${service.price}</span>
              <Link to={`/book?service=${service.id}&with=${person.id}`} className="btn btn-small">Book this<span className="sr-only">: knee assessment with {person.first}</span></Link>
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold">{kneeCheck.high.title}</p>
            <p className="mt-1">{kneeCheck.high.text}</p>
          </>
        )}
      </div>
      <p className="mt-3 border-t border-petrol/20 pt-3 text-base text-faded lg:col-start-2 lg:self-end">{kneeCheck.note}</p>
    </div>
  );
}
