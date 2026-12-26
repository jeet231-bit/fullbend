import { Suspense } from 'react';
import { Link } from 'react-router';
import { Figure } from '../components/Figure.tsx';
import { HoursTable } from '../components/Layout.tsx';
import { LegHero } from '../components/LegHero.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs.tsx';
import { practitionerById, promises, regions, serviceById, team } from '../content.ts';
import { useClinicNow } from '../lib/hooks.ts';
import { weekHours } from '../lib/hours.ts';
import { formatDay, formatTime, nextOpening, openStatus, weekday } from '../lib/schedule.ts';

export function Home() {
  const now = useClinicNow();
  const next = now && nextOpening('evaluation', 'any', now);
  return (
    <>
      <section className="overflow-hidden">
        <div className="wrap grid items-center gap-6 pb-12 pt-8 sm:pt-12 lg:min-h-[41rem] lg:grid-cols-[1fr_1.05fr] lg:py-6">
          <div>
            <h1 tabIndex={-1}>Get back the movement you stopped trusting</h1>
            <p className="mt-6 max-w-lg text-lg">Physical therapy in Austin for knees, backs and shoulders. You see the same therapist every visit, and you leave knowing exactly what to do next.</p>
            <div className="actions mt-8">
              <Link to="/book" className="btn btn-pink">Book a visit</Link>
              <Link to="/services" className="link">See services and prices</Link>
            </div>
            <p className="mt-6 min-h-14 max-w-md">
              {next && <>Next first visit: <Link className="font-semibold underline underline-offset-4" to={`/book?service=evaluation&with=any&day=${next.day}&time=${next.slot.start}`}>{formatDay(next.day, { weekday: 'short', month: 'short', day: 'numeric' })} at {formatTime(next.slot.start)}</Link> with {practitionerById(next.slot.who)!.first}</>}
            </p>
          </div>
          <LegHero />
        </div>
      </section>

      {/* Each section below the hero wakes up on its own, so no single step is long. */}
      <Suspense>
      <section className="bg-white py-16 sm:py-24" aria-labelledby="hurts">
        <div className="wrap">
          <h2 id="hurts">Where does it hurt?</h2>
          <Tabs defaultValue={regions[0].id} orientation="vertical" className="mt-8 grid gap-8 md:grid-cols-[17rem_1fr] md:gap-16">
            <TabsList aria-labelledby="hurts" className="content-start md:flex-col md:items-start">
              {regions.map(r => <TabsTrigger key={r.id} value={r.id} className="md:px-6 md:py-2 md:text-4xl">{r.name}</TabsTrigger>)}
            </TabsList>
            {regions.map(r => {
              const service = serviceById(r.service)!;
              return (
                <TabsContent key={r.id} value={r.id} className="max-w-xl md:min-h-80 md:pt-2">
                  <p className="font-display text-2xl font-medium leading-snug">{r.feels}</p>
                  <p className="mt-5 text-lg">{r.plan}</p>
                  <p className="mt-5">Start with {practitionerById(r.who)!.first}: {service.name.toLowerCase()}, ${service.price}.</p>
                  <Link to={`/book?service=${r.service}&with=${r.who}`} className="btn mt-7">Book for your {r.name.toLowerCase()}</Link>
                </TabsContent>
              );
            })}
          </Tabs>
        </div>
      </section>
      </Suspense>

      <Suspense>
      <section className="py-16 sm:py-24" aria-labelledby="why">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 id="why" className="max-w-xs">What you can hold us to</h2>
          <dl className="space-y-9">
            {promises.map(p => (
              <div key={p.title}>
                <dt className="font-display text-xl font-semibold sm:text-2xl">{p.title}</dt>
                <dd className="mt-2 max-w-xl text-lg">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      </Suspense>

      <Suspense>
      <section aria-labelledby="who" className="bg-white pt-16 sm:pt-24">
        <div className="wrap flex flex-wrap items-end justify-between gap-4">
          <h2 id="who">Who you will see</h2>
          <Link to="/team" className="link">Meet the whole team</Link>
        </div>
        <ul className="mt-10 md:grid md:grid-cols-5">
          {team.map(p => (
            <li key={p.id} className="border-t-2 border-salt md:border-0">
              <Link to={`/team#${p.id}`} className="group flex h-full items-stretch md:flex-col">
                <Figure person={p} className="w-32 shrink-0 md:w-full" />
                <span className="flex flex-col justify-center px-5 py-4 md:justify-start md:pb-10 md:pt-5">
                  <span className="font-display text-lg font-semibold decoration-pink decoration-[3px] underline-offset-4 group-hover:underline">{p.first}</span>{' '}
                  <span>{p.focus}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      </Suspense>

      <Suspense>
      <section className="on-dark bg-petrol text-white">
        <div className="wrap">
          <div className="grid gap-14 border-b-2 border-white/20 py-16 sm:py-24 md:grid-cols-2 lg:gap-24">
            <div>
              <h2>Your first visit takes an hour</h2>
              <p className="mt-5 max-w-md text-lg">Wear something you can move in. Fill in the new patient form at home and we can spend the whole hour on you.</p>
              <div className="actions mt-8">
                <Link to="/book?service=evaluation" className="btn btn-pink">Book your first visit</Link>
                <Link to="/intake" className="link">Fill in the form</Link>
              </div>
            </div>
            <div>
              <h2>Hours</h2>
              <p className="mb-4 mt-3 min-h-7">{now && `${openStatus(now)}, Central Time.`}</p>
              <div className="-mx-4"><HoursTable hours={weekHours} today={now && weekday(now.day)} /></div>
            </div>
          </div>
        </div>
      </section>
      </Suspense>
    </>
  );
}
