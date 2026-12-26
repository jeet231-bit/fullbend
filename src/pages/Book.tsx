import { lazy, Suspense, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Figure } from '../components/Figure.tsx';
import { check, formatPhone, FormProvider, TextField, useForm } from '../components/Forms.tsx';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from '../components/ui/alert-dialog.tsx';
import { Button } from '../components/ui/button.tsx';
import { practitionerById, serviceById, services, team, type Practitioner, type PractitionerId, type Service } from '../content.ts';
import { saveBooking, useBooking, type Booking } from '../lib/booking.ts';
import { useClinicNow } from '../lib/hooks.ts';
import { addDays, DAYS_AHEAD, daySlots, formatDay, formatTime, nextOpening, type ClinicNow, type Day, type Slot } from '../lib/schedule.ts';

const loadPickTime = () => import('./book/PickTime.tsx');
const PickTime = lazy(loadPickTime);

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

  // Fetch the calendar while the visitor is still on the first steps.
  useEffect(() => { void loadPickTime(); }, []);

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
            <Suspense fallback={<div className="min-h-[36rem]" />}><PickTime key={`${service!.id}-${who}`} service={service!} who={who!} now={now!} missed={!!(day && time)}
              pick={(d, s) => go({ day: d, time: String(s.start) })} anyone={() => go({ with: 'any', day: null, time: null })} /></Suspense>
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
        {change && <Button type="button" variant="link" onClick={change} className="-my-2.5 shrink-0 font-normal">Change<span className="sr-only"> {label.toLowerCase()}</span></Button>}
      </dd>
    </div>
  );
}

const Option = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <Button type="button" variant="row" onClick={onClick}>{children}</Button>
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

const sample = { firstName: 'Sam', lastName: 'Sample', phone: '(555) 555-0100', email: 'sam@example.com', reason: 'My knee aches after about three miles.' };

function Details({ confirm }: { confirm: (firstName: string) => void }) {
  const form = useForm({
    firstName: check.filled('Enter your first name.'),
    lastName: check.filled('Enter your last name.'),
    phone: check.phone,
    email: check.email,
  }, data => confirm(String(data.get('firstName')).trim()));
  return (
    <FormProvider value={form.state}>
    <form key={form.formKey} {...form.props} className="max-w-2xl">
      <p>This is a concept site, so feel free to use made-up details. Nothing is sent.</p>
      <Button type="button" variant="link" className="mt-2" onClick={() => form.fill(sample)}>Fill with sample details</Button>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <TextField label="First name" name="firstName" autoComplete="given-name" />
        <TextField label="Last name" name="lastName" autoComplete="family-name" />
        <TextField label="Mobile phone" name="phone" type="tel" autoComplete="tel-national" onInput={formatPhone} hint="For your WhatsApp reminder" />
        <TextField label="Email" name="email" type="email" autoComplete="email" />
        <TextField label="What should we know before you come in?" name="reason" rows={3} optional className="sm:col-span-2" />
      </div>
      <p className="mt-6">You pay at the visit. Changes are free up to 24 hours ahead.</p>
      <Button className="mt-5 w-full sm:w-auto">Book this visit</Button>
    </form>
    </FormProvider>
  );
}

function ConfirmMove({ from, day, slot, confirm, back }: { from: Booking; day: Day; slot: Slot; confirm: () => void; back: () => void }) {
  return (
    <div>
      <p className="text-lg">From {short(from.day)} at {formatTime(from.start)} with {practitionerById(from.who)!.first}, to:</p>
      <p className="mt-3 inline-block rounded-[2rem] bg-pink px-6 py-3 font-display text-xl font-semibold leading-snug">{short(day)} at {formatTime(slot.start)} with {practitionerById(slot.who)!.first}</p>
      <p className="actions mt-8"><Button type="button" onClick={confirm}>Move my visit</Button><Button type="button" variant="link" onClick={back}>Pick another time</Button></p>
    </div>
  );
}

function Visit({ booking, heading }: { booking: Booking; heading: RefObject<HTMLHeadingElement | null> }) {
  const cancelled = useRef(false);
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
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="outline"><Link to={`/book?move&with=${booking.who}`}>Reschedule</Link></Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button type="button" variant="outline">Cancel visit</Button></AlertDialogTrigger>
            <AlertDialogContent onCloseAutoFocus={e => {
              // After cancelling, the page's new heading takes focus instead of the button that is gone.
              if (cancelled.current) { e.preventDefault(); heading.current?.focus({ preventScroll: true }); }
            }}>
              <AlertDialogTitle>Cancel this visit?</AlertDialogTitle>
              <AlertDialogDescription>{when} with {person.first}. Someone else will be able to book this time.</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogAction onClick={() => { cancelled.current = true; saveBooking({ ...booking, status: 'cancelled' }); }}>Yes, cancel it</AlertDialogAction>
                <AlertDialogCancel>Keep my visit</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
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
