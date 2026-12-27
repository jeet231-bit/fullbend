import { Suspense } from 'react';
import { Link } from 'react-router';
import { Figure } from '../components/Figure.tsx';
import { Photo } from '../components/Photo.tsx';
import { HoursTable } from '../components/Layout.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs.tsx';
import { firstVisit, practitionerById, promises, regions, serviceById, team } from '../content.ts';
import { useClinicNow } from '../lib/hooks.ts';
import { weekHours } from '../lib/hours.ts';
import { Hero } from './home/Hero.tsx';
import { KneeCheck } from './home/KneeCheck.tsx';
import { TrustStrip } from './home/TrustStrip.tsx';
import { formatDay, formatTime, nextOpening, openStatus, weekday } from '../lib/schedule.ts';

export function Home() {
  const now = useClinicNow();
  const next = now && nextOpening('evaluation', 'any', now);
  return (
    <>
      <Hero>
        <div className="actions mt-7">
          <Link to="/book" className="btn">Book a visit</Link>
          <Link to="/services" className="link">See services and prices</Link>
        </div>
        <p className="mt-5 min-h-14 max-w-md sm:min-h-7 sm:max-w-none">
          {next && <>Next first visit: <Link className="font-semibold underline underline-offset-4" to={`/book?service=evaluation&with=any&day=${next.day}&time=${next.slot.start}`}>{formatDay(next.day, { weekday: 'short', month: 'short', day: 'numeric' })} at {formatTime(next.slot.start)}</Link> with {practitionerById(next.slot.who)!.first}</>}
        </p>
      </Hero>
      <TrustStrip />
      {/* Each section below the hero wakes up on its own, so no single step is long. */}
      <Suspense>
      <section className="later py-16 sm:py-24" aria-labelledby="hurts">
        <div className="wrap">
          <h2 id="hurts">Where does it hurt?</h2>
          <Tabs defaultValue={regions[0].id} orientation="vertical" className="mt-8 grid gap-8 md:grid-cols-[11rem_1fr] md:gap-16">
            <TabsList aria-labelledby="hurts" className="content-start gap-x-6 gap-y-2 md:flex-col md:items-start md:gap-y-3">
              {regions.map(r => <TabsTrigger key={r.id} value={r.id}>{r.name}</TabsTrigger>)}
            </TabsList>
            {regions.map(r => {
              const service = serviceById(r.service)!;
              return (
                <TabsContent key={r.id} value={r.id} className="md:min-h-80 md:pt-2">
                  <div className={r.id === 'knee' ? 'grid gap-10' : ''}>
                  <div className="max-w-xl">
                  <p className="font-serif text-3xl leading-tight sm:text-4xl">{r.feels}</p>
                  <p className="mt-5 text-lg">{r.plan}</p>
                  <p className="mt-5">Start with {practitionerById(r.who)!.first}: {service.name.toLowerCase()}, ${service.price}.</p>
                  <Link to={`/book?service=${r.service}&with=${r.who}`} className={`btn mt-7 ${r.id === 'knee' ? 'btn-line' : ''}`}>Book for your {r.name.toLowerCase()}</Link>
                  </div>
                  {r.id === 'knee' && <KneeCheck />}
                  </div>
                </TabsContent>
              );
            })}
          </Tabs>
        </div>
      </section>
      </Suspense>

      <Suspense>
      <section className="later bg-white lg:grid lg:grid-cols-2" aria-labelledby="first">
        <Photo name="room" width={1200} height={1313} sizes="(min-width: 1024px) 50vw, 100vw" alt="A bright rehab studio with wooden exercise equipment and plants" className="h-full max-h-[24rem] w-full object-cover lg:max-h-none" />
        <div className="px-5 py-14 sm:px-8 sm:py-20 lg:max-w-[38rem] lg:py-24 lg:pl-16">
          <h2 id="first">What your first visit looks like</h2>
          <ol className="mt-8 divide-y divide-petrol/20 border-y border-petrol/20">
            {firstVisit.map(v => (
              <li key={v.title} className="grid grid-cols-[4.75rem_1fr] gap-x-5 py-5">
                <p className="leading-tight"><span className="block font-serif text-4xl leading-none">{v.minutes}</span> <span className="text-faded">minutes</span></p>
                <div><h3>{v.title}</h3><p className="mt-1">{v.text}</p></div>
              </li>
            ))}
          </ol>
          <Link to="/book?service=evaluation" className="btn mt-8">Book your first visit</Link>
        </div>
      </section>
      </Suspense>

      <Suspense>
      <section className="later py-16 sm:py-24" aria-labelledby="why">
        <div className="wrap grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
          <div>
            <h2 id="why">What you can hold us to</h2>
            <dl className="mt-8 space-y-7">
              {promises.map(p => (
                <div key={p.title}>
                  <dt className="text-xl font-semibold">{p.title}</dt>
                  <dd className="mt-1 max-w-xl">{p.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Photo name="runner" width={1200} height={923} sizes="(min-width: 1024px) 34rem, 92vw" alt="Someone running down an open gravel road, seen from behind" className="w-full" />
        </div>
      </section>
      </Suspense>
      <Suspense>
      <section aria-labelledby="who" className="later bg-white pt-16 sm:pt-24">
        <div className="wrap flex flex-wrap items-end justify-between gap-4">
          <h2 id="who">Who you will see</h2>
          <Link to="/team" className="link">Meet the whole team</Link>
        </div>
        <ul className="mt-10 md:grid md:grid-cols-5">
          {team.map(p => (
            <li key={p.id} className="border-t border-petrol/15 md:border-0">
              <Link to={`/team#${p.id}`} className="group flex h-full items-stretch md:flex-col">
                <Figure person={p} className="w-32 shrink-0 md:w-full" />
                <span className="flex flex-col justify-center px-5 py-4 md:justify-start md:pb-10 md:pt-5">
                  <span className="text-lg font-semibold decoration-pink decoration-2 underline-offset-4 group-hover:underline">{p.first}</span>{' '}
                  <span>{p.focus}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      </Suspense>

      <Suspense>
      <section className="later on-dark bg-petrol text-white">
        <div className="wrap">
          <div className="grid gap-14 border-b border-white/20 py-16 sm:py-24 md:grid-cols-2 lg:gap-24">
            <div>
              <h2>Give us an hour</h2>
              <p className="mt-5 max-w-md text-lg">Wear something you can move in. Fill in the new patient form at home and we can spend the whole hour on you.</p>
              <div className="actions mt-8">
                <Link to="/book" className="btn btn-light">Book a visit</Link>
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
