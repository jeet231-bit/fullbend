import { useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Figure } from '../components/Figure.tsx';
import { check, Field, fillSample, formatPhone, validate, type Errors } from '../components/Forms.tsx';
import { practitionerById, serviceById, services, team, type Practitioner, type PractitionerId, type Service } from '../content.ts';
import { saveBooking, useBooking, type Booking } from '../lib/booking.ts';
import { useClinicNow } from '../lib/hooks.ts';
import { addDays, DAYS_AHEAD, daySlots, formatDay, formatTime, holiday, nextOpening, weekday, type ClinicNow, type Day, type Slot } from '../lib/schedule.ts';

const STEPS = ['Service', 'Practitioner', 'Time', 'Your details'];
const short = (day: Day) => formatDay(day, { weekday: 'short', month: 'short', day: 'numeric' });
const long = (day: Day) => formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' });

/**
 * Every choice except the visitor's details lives in the address, so the Back button undoes one
 * choice at a time and other pages can link straight to a step.
 */
export function Book() {
  const now = useClinicNow();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const booking = useBooking();
  const heading = useRef<HTMLHeadingElement>(null);
  const lastView = useRef<string | null>(null);

  // Until the clock is known, render what the prebuilt page contains: step one.
  const get = (key: string) => (now ? params.get(key) : null);
  const moving = get('move') !== null && booking && booking.status !== 'cancelled' ? booking : null;
  const service = serviceById(moving?.service ?? get('service')) ?? null;
  const withParam = get('with');
  const person = practitionerById(withParam) ?? null;
  const who: PractitionerId | 'any' | null = withParam === 'any' ? 'any'
    : person && (!service || person.services.includes(service.id)) ? person.id : null;
  const day = get('day'), time = get('time');
  const slot = now && service && who && time && day && /^\d{4}-\d\d-\d\d$/.test(day) && day <= addDays(now.day, DAYS_AHEAD)
    ? daySlots(service.id, who, day, now).find(s => s.start === Number(time) && s.open) ?? null
    : null;

  const showing = get('view') === 'visit' ? booking : null;
  const step = !service ? 0 : !who ? 1 : !slot ? 2 : 3;
  const view = showing ? `visit-${showing.status}` : `step-${step}`;
  const ready = now !== null;

  useEffect(() => {
    if (!ready) return;
    if (lastView.current !== null && lastView.current !== view) {
      scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
    lastView.current = view;
  }, [view, ready]);

  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    navigate(`/book?${next}`);
  };
  const confirm = (firstName: string) => {
    if (!service || !slot?.who || !day) return;
    saveBooking({ service: service.id, who: slot.who, day, start: slot.start, firstName, status: moving ? 'moved' : 'booked' });
    navigate('/book?view=visit', { replace: true });
  };

  if (showing) return <Visit booking={showing} heading={heading} />;

  const titles = ['What do you need?', 'Who would you like to see?', moving ? 'Pick a new time' : 'When works for you?', moving ? 'Move your visit?' : 'Who is the visit for?'];
  return (
    <div className="wrap pb-20 pt-6 sm:pt-10">
      <Progress step={step} />
      <h1 ref={heading} tabIndex={-1} className="mt-8 !text-[clamp(2rem,1.5rem+2vw,3rem)]">{titles[step]}</h1>
      {step === 0 && booking && booking.status !== 'cancelled' && (
        <p className="mt-4">You already have a visit on {short(booking.day)} at {formatTime(booking.start)}. <Link to="/book?view=visit" className="link">View or change it</Link></p>
      )}
      <div className={`mt-8 grid gap-10 ${step ? 'lg:grid-cols-[1fr_19rem]' : ''}`}>
        <div className="min-w-0">
          {step === 0 && <PickService only={person} pick={id => go({ service: id })} />}
          {step === 1 && <PickPerson service={service!} now={now!} pick={id => go({ with: id })} />}
          {step === 2 && (
            <PickTime key={`${service!.id}-${who}`} service={service!} who={who!} now={now!} missed={!!(day && time)}
              pick={(d, s) => go({ day: d, time: String(s.start) })} anyone={() => go({ with: 'any', day: null, time: null })} />
          )}
          {step === 3 && (moving
            ? <ConfirmMove from={moving} day={day!} slot={slot!} confirm={() => confirm(moving.firstName)} back={() => go({ day: null, time: null })} />
            : <Details confirm={confirm} />)}
        </div>
        {step > 0 && (
          <aside aria-label="Your visit so far" className="self-start bg-white p-6 lg:sticky lg:top-24">
            <dl className="space-y-4">
              <Chosen label="Service" value={service!.name} extra={`${service!.minutes} minutes, $${service!.price}`} change={moving ? undefined : () => go({ service: null, with: null, day: null, time: null })} />
              {who && <Chosen label="Practitioner" value={slot?.who ? practitionerById(slot.who)!.name : who === 'any' ? 'First available' : practitionerById(who)!.name} change={() => go({ with: null, day: null, time: null })} />}
              {slot && <Chosen label="Time" value={long(day!)} extra={`${formatTime(slot.start)} Central Time`} change={() => go({ day: null, time: null })} />}
            </dl>
          </aside>
        )}
      </div>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <div>
      <p className="sm:sr-only">Step {step + 1} of 4: {STEPS[step]}</p>
      <div aria-hidden="true">
        <div className="mt-2 h-4 overflow-hidden rounded-full bg-sky sm:mt-0">
          <div className="h-full rounded-full bg-pink transition-[width] duration-500 ease-out" style={{ width: `${(step + 1) * 25}%` }} />
        </div>
        <div className="mt-2 hidden grid-cols-4 sm:grid">{STEPS.map((s, i) => <span key={s} className={`pr-3 text-right ${i === step ? 'font-semibold' : ''}`}>{s}</span>)}</div>
      </div>
    </div>
  );
}

function Chosen({ label, value, extra, change }: { label: string; value: string; extra?: string; change?: () => void }) {
  return (
    <div>
      <dt className="text-base">{label}</dt>
      <dd className="flex items-start justify-between gap-3">
        <span className="font-semibold leading-snug">{value}{extra && <span className="block font-normal">{extra}</span>}</span>
        {change && <button type="button" onClick={change} className="-my-2.5 -mr-2 min-h-11 shrink-0 px-2 underline underline-offset-4">Change<span className="sr-only"> {label.toLowerCase()}</span></button>}
      </dd>
    </div>
  );
}

const Option = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className="flex w-full items-center gap-5 bg-white p-4 text-left transition-colors hover:bg-pink sm:px-6">{children}</button>
);

function PickService({ only, pick }: { only: Practitioner | null; pick: (id: string) => void }) {
  const list = only ? services.filter(s => only.services.includes(s.id)) : services;
  return (
    <>
      {only && <p className="mb-5">Showing what {only.first} offers. <Link to="/book" className="link">Show every service</Link></p>}
      <ul className="grid gap-1.5 lg:grid-cols-2">
        {list.map(s => (
          <li key={s.id} className="flex">
            <Option onClick={() => pick(s.id)}>
              <span className="flex-1"><span className="block font-display text-lg font-semibold leading-snug">{s.name}</span> <span className="mt-1 block leading-snug">{s.line}</span></span>
              <span className="shrink-0 text-right"><span className="block font-display text-xl font-semibold">${s.price}</span> <span className="block text-base">{s.minutes} min</span></span>
            </Option>
          </li>
        ))}
      </ul>
    </>
  );
}

function PickPerson({ service, now, pick }: { service: Service; now: ClinicNow; pick: (id: string) => void }) {
  const people = team.filter(p => p.services.includes(service.id));
  const soonest = (id: PractitionerId | 'any') => {
    const next = nextOpening(service.id, id, now);
    return next ? `Next opening ${short(next.day)} at ${formatTime(next.slot.start)}` : 'No openings in the next four weeks';
  };
  return (
    <ul className="grid gap-1.5">
      {people.length > 1 && (
        <li><Option onClick={() => pick('any')}>
          <span className="flex w-20 shrink-0 justify-center -space-x-2" aria-hidden="true">{['bg-pink', 'bg-sky', 'bg-petrol'].map(c => <span key={c} className={`h-14 w-6 rotate-12 rounded-full ring-2 ring-white ${c}`} />)}</span>
          <span><span className="block font-display text-lg font-semibold">First available</span> <span className="block">{soonest('any')}</span></span>
        </Option></li>
      )}
      {people.map(p => (
        <li key={p.id}><Option onClick={() => pick(p.id)}>
          <span aria-hidden="true" className="shrink-0"><Figure person={p} className="w-20" /></span>
          <span><span className="block font-display text-lg font-semibold leading-snug">{p.name}</span> <span className="block">{p.focus}</span> <span className="block">{soonest(p.id)}</span></span>
        </Option></li>
      ))}
    </ul>
  );
}

function Arrow({ label, d, disabled, onClick }: { label: string; d: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="grid size-11 place-items-center rounded-full bg-white hover:bg-sky disabled:opacity-35 disabled:hover:bg-white">
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
    </button>
  );
}

interface PickTimeProps {
  service: Service;
  who: PractitionerId | 'any';
  now: ClinicNow;
  /** The address named a time that is no longer open. */
  missed: boolean;
  pick: (day: Day, slot: Slot) => void;
  anyone: () => void;
}

function PickTime({ service, who, now, missed, pick, anyone }: PickTimeProps) {
  const monday = addDays(now.day, -((weekday(now.day) + 6) % 7));
  const last = addDays(now.day, DAYS_AHEAD);
  const [day, setDay] = useState<Day>(() => nextOpening(service.id, who, now)?.day ?? now.day);
  const week = Math.floor((Date.parse(day) - Date.parse(monday)) / 604800000);
  const daysOf = (w: number) => Array.from({ length: 7 }, (_, i) => addDays(monday, w * 7 + i));
  const days = daysOf(week);
  const openOn = (d: Day) => (d > last ? 0 : daySlots(service.id, who, d, now).filter(s => s.open).length);
  const turn = (by: number) => {
    const options = daysOf(week + by).filter(d => d >= now.day && d <= last);
    setDay(options.find(d => openOn(d)) ?? options[0]);
  };
  const slots = daySlots(service.id, who, day, now);
  const parts = [
    { name: 'Morning', slots: slots.filter(s => s.start < 720) },
    { name: 'Afternoon', slots: slots.filter(s => s.start >= 720 && s.start < 1020) },
    { name: 'Evening', slots: slots.filter(s => s.start >= 1020) },
  ].filter(p => p.slots.length);
  const person = who === 'any' ? null : practitionerById(who)!;
  const closed = holiday(day);

  return (
    <div>
      {missed && <p role="status" className="note mb-6">That time is no longer open. Here is what is.</p>}
      <div className="flex items-center justify-between gap-3">
        <h2 className="!text-xl">{formatDay(days[0], { month: 'short', day: 'numeric' })} to {formatDay(days[6], { month: 'short', day: 'numeric' })}</h2>
        <div className="flex gap-2">
          <Arrow label="Previous week" d="M15 5 L8 12 L15 19" disabled={week === 0} onClick={() => turn(-1)} />
          <Arrow label="Next week" d="M9 5 L16 12 L9 19" disabled={addDays(monday, (week + 1) * 7) > last} onClick={() => turn(1)} />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5" role="group" aria-label="Choose a day">
        {days.map(d => {
          const open = openOn(d), picked = d === day;
          return (
            <button key={d} type="button" disabled={!open} aria-pressed={picked} onClick={() => setDay(d)}
              className={`flex flex-col items-center rounded-full py-3 transition-colors ${picked ? 'bg-pink' : open ? 'bg-white hover:bg-sky' : 'text-faded'}`}>
              <span className="text-sm">{formatDay(d, { weekday: 'short' })}</span>
              <span className="font-display text-xl font-semibold">{Number(d.slice(8))}</span>
              <span className="sr-only">{open ? `${open} open` : 'nothing open'}</span>
              <span className={`mt-1 h-1.5 w-5 rounded-full ${open ? 'bg-petrol' : ''}`} />
            </button>
          );
        })}
      </div>

      <div className="mt-8" aria-live="polite">
        <h2 className="!text-xl">{long(day)}</h2>
        <p className="mt-1">All times are Central. Crossed-out times are booked.</p>
        {!slots.some(s => s.open) && <p className="mt-5">{closed ? `We are closed for ${closed}.` : 'Nothing is open on this day.'}</p>}
        {parts.map(part => (
          <section key={part.name} className="mt-6">
            <h3 className="!text-base">{part.name}</h3>
            <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
              {part.slots.map(s => (
                <li key={s.start}>
                  <button type="button" disabled={!s.open} onClick={() => pick(day, s)} aria-label={s.open ? undefined : `${formatTime(s.start)}, booked`}
                    className={`min-h-12 w-full whitespace-nowrap rounded-full tabular-nums ${s.open ? 'bg-white font-semibold transition-colors hover:bg-pink' : 'bg-[#d3e1e7] text-faded line-through'}`}>
                    {formatTime(s.start)}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {person && team.filter(p => p.services.includes(service.id)).length > 1 && (
        <p className="mt-8">Can't find a time with {person.first}? <button type="button" onClick={anyone} className="link">See everyone's openings</button></p>
      )}
    </div>
  );
}

const sample = { firstName: 'Sam', lastName: 'Sample', phone: '(555) 555-0100', email: 'sam@example.com', reason: 'My knee aches after about three miles.' };

function Details({ confirm }: { confirm: (firstName: string) => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(e.currentTarget, {
      firstName: check.filled('Enter your first name.'),
      lastName: check.filled('Enter your last name.'),
      phone: check.phone,
      email: check.email,
    });
    setErrors(found);
    if (!Object.keys(found).length) confirm(String(new FormData(e.currentTarget).get('firstName')).trim());
  };
  return (
    <form ref={form} noValidate onSubmit={submit} className="max-w-2xl">
      <p>This is a concept site, so feel free to use made-up details. Nothing is sent.</p>
      <button type="button" className="link mt-2 min-h-11" onClick={() => { fillSample(form.current, sample); setErrors({}); }}>Fill with sample details</button>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field label="First name" name="firstName" autoComplete="given-name" errors={errors} />
        <Field label="Last name" name="lastName" autoComplete="family-name" errors={errors} />
        <Field label="Mobile phone" name="phone" type="tel" autoComplete="tel-national" onInput={formatPhone} errors={errors} hint="For your WhatsApp reminder" />
        <Field label="Email" name="email" type="email" autoComplete="email" errors={errors} />
        <Field label="What should we know before you come in?" name="reason" rows={3} optional className="sm:col-span-2" />
      </div>
      <p className="mt-6">You pay at the visit. Changes are free up to 24 hours ahead.</p>
      <button className="btn mt-5 w-full sm:w-auto">Book this visit</button>
    </form>
  );
}

function ConfirmMove({ from, day, slot, confirm, back }: { from: Booking; day: Day; slot: Slot; confirm: () => void; back: () => void }) {
  return (
    <div>
      <p className="text-lg">From {short(from.day)} at {formatTime(from.start)} with {practitionerById(from.who)!.first}, to:</p>
      <p className="mt-3 inline-block rounded-[2rem] bg-pink px-6 py-3 font-display text-xl font-semibold leading-snug">{short(day)} at {formatTime(slot.start)} with {practitionerById(slot.who)!.first}</p>
      <p className="actions mt-8"><button type="button" className="btn" onClick={confirm}>Move my visit</button><button type="button" className="link min-h-11" onClick={back}>Pick another time</button></p>
    </div>
  );
}

function Visit({ booking, heading }: { booking: Booking; heading: RefObject<HTMLHeadingElement | null> }) {
  const [asking, setAsking] = useState(false);
  const question = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (asking) question.current?.focus(); }, [asking]);
  const service = serviceById(booking.service)!, person = practitionerById(booking.who)!;
  const when = `${long(booking.day)} at ${formatTime(booking.start).replace(' ', '\u00a0')}`;

  if (booking.status === 'cancelled') return (
    <div className="wrap min-h-[60vh] py-14 sm:py-24">
      <h1 ref={heading} tabIndex={-1}>Your visit is cancelled</h1>
      <p className="mt-6 max-w-xl text-lg">{when} with {person.first} is open again for someone else. This is a concept, so nothing was sent or charged.</p>
      <p className="actions mt-8"><Link to="/book" className="btn">Book another visit</Link><Link to="/" className="link">Back to the homepage</Link></p>
    </div>
  );

  return (
    <div className="wrap grid gap-12 py-12 sm:py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
      <div>
        <h1 ref={heading} tabIndex={-1} className="!text-[clamp(2rem,1.5rem+2.6vw,3.5rem)]">{booking.status === 'moved' ? `Your visit has moved, ${booking.firstName}` : `You're booked, ${booking.firstName}`}</h1>
        <p className="mt-7 inline-block rounded-[2rem] bg-pink px-6 py-3 font-display text-xl font-semibold leading-snug sm:text-2xl">{when}</p>
        <p className="mt-6 text-lg">{service.name} with {person.name}.<br />{service.minutes} minutes, ${service.price}, paid at the visit. Central Time.</p>
        <p className="note mt-6 max-w-xl">This is a concept, so nothing was sent or charged. Your pretend booking stays in this browser tab until you close it.</p>
        {asking ? (
          <div className="mt-8">
            <p ref={question} tabIndex={-1} className="font-display text-lg font-semibold outline-none">Cancel {when}?</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className="btn" onClick={() => saveBooking({ ...booking, status: 'cancelled' })}>Yes, cancel it</button>
              <button type="button" className="btn btn-line" onClick={() => setAsking(false)}>Keep my visit</button>
            </div>
          </div>
        ) : (
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/book?move&with=${booking.who}`} className="btn btn-line">Reschedule</Link>
            <button type="button" className="btn btn-line" onClick={() => setAsking(true)}>Cancel visit</button>
          </div>
        )}
      </div>
      <div className="space-y-10">
        <section>
          <h2 className="!text-2xl">Your reminder</h2>
          <p className="mt-3">You'd get a WhatsApp and email reminder 24 hours before. It would read:</p>
          <p className="mt-4 rounded-2xl rounded-tl-none bg-white p-5">Hi {booking.firstName}, this is Fullbend. See you tomorrow, {short(booking.day)} at {formatTime(booking.start)}, with {person.first}. Reply C to confirm or R to reschedule.</p>
        </section>
        <section>
          <h2 className="!text-2xl">Before you come</h2>
          <p className="mt-3">New to Fullbend? The new patient form takes about five minutes.</p>
          <p className="mt-4"><Link to="/intake" className="link">Fill in the new patient form</Link></p>
        </section>
      </div>
    </div>
  );
}
