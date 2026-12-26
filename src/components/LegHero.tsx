import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { MAX_BEND as MAX, REST_BEND as REST } from '../lib/bend.ts';
import type { Leg } from '../lib/leg.ts';

/** The taped knee: a still image first, then the live version once the page has settled. */
export function LegHero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const leg = useRef<Leg | null>(null);
  const frame = useRef(0);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const [live, setLive] = useState(false);
  const [angle, setAngle] = useState(REST);

  const readout = useRef<HTMLSpanElement>(null);

  const show = (degrees: number) => {
    const next = Math.min(MAX, Math.max(0, degrees));
    leg.current?.draw(next);
    setAngle(Math.round(next));
  };
  /** Stop the opening move and hand over to the visitor. */
  const take = () => {
    cancelAnimationFrame(frame.current);
    readout.current!.textContent = `${angle}°`;
  };

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = canvas.current!;
    let gone = false;
    let timer = 0;

    const start = async () => {
      const { createLeg } = await import('../lib/leg.ts');
      if (gone) return;
      const size = Math.min(1100, Math.round(el.clientWidth * Math.min(devicePixelRatio, 2)));
      el.width = el.height = size;
      leg.current = createLeg(el);
      if (!leg.current) return;
      leg.current.draw(REST);
      setLive(true);
      // One slow repetition: straighten, then bend back to where the still image was.
      const began = performance.now() + 500;
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - began) / 3400));
        // It ends where it began, so React does not need to hear about every frame.
        const bend = REST - (REST - 6) * Math.sin(Math.PI * t) ** 2;
        leg.current?.draw(bend);
        readout.current!.textContent = `${Math.round(bend)}°`;
        if (t < 1) frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    };
    const whenIdle = () => { timer = window.setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(() => void start()) : void start()), 300); };
    if (document.readyState === 'complete') whenIdle();
    else addEventListener('load', whenIdle, { once: true });

    return () => {
      gone = true;
      removeEventListener('load', whenIdle);
      clearTimeout(timer);
      cancelAnimationFrame(frame.current);
      leg.current?.destroy();
      leg.current = null;
    };
  }, []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!live) return;
    take();
    drag.current = { x: e.clientX, from: angle };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) show(drag.current.from - ((e.clientX - drag.current.x) / e.currentTarget.clientWidth) * 200);
  };
  const up = () => { drag.current = null; };

  return (
    <div className="relative mx-auto w-full max-w-[36rem]">
      <div
        className={`relative aspect-square w-full touch-pan-y select-none ${live ? 'cursor-ew-resize' : ''}`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        <img
          src="/leg-800.webp" srcSet="/leg-480.webp 480w, /leg-800.webp 800w, /leg-1100.webp 1100w" sizes="(min-width: 1024px) 36rem, 92vw"
          width={1100} height={1100} draggable={false}
          alt="A sculpted leg bent at the knee, with pink and blue tape around the kneecap and an angle dial behind it"
          className={`absolute inset-0 size-full ${live ? 'invisible' : ''}`}
        />
        <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full ${live ? '' : 'invisible'}`} />
        <p className="absolute right-[4%] top-[8%] text-right">
          <span ref={readout} className="block font-display text-5xl font-semibold sm:text-6xl">{`${angle}°`}</span>
          <span className="text-base">knee bend</span>
        </p>
      </div>
      <div className={`mx-auto mt-1 flex max-w-sm items-center gap-4 ${live ? '' : 'invisible'}`}>
        <label htmlFor="bend" className="shrink-0 text-base font-medium">Bend the knee</label>
        <input id="bend" type="range" min={0} max={MAX} value={angle} aria-valuetext={`${angle} degrees`} className="tape-range w-full"
          onChange={e => { take(); show(Number(e.target.value)); }} />
      </div>
    </div>
  );
}