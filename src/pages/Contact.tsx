import { useState } from 'react';
import { Link } from 'react-router';
import { check, FormProvider, TextField, useForm } from '../components/Forms.tsx';
import { HoursTable, PageHeader } from '../components/Layout.tsx';
import { Photo } from '../components/Photo.tsx';
import { Button } from '../components/ui/button.tsx';
import { site } from '../content.ts';
import { useClinicNow } from '../lib/hooks.ts';
import { weekHours } from '../lib/hours.ts';
import { openStatus, weekday } from '../lib/schedule.ts';

export function Contact() {
  const now = useClinicNow();
  const [done, setDone] = useState(false);
  const form = useForm({
    name: check.filled('Enter your name.'),
    email: check.email,
    message: check.filled('Write a short message.'),
  }, () => setDone(true));

  return (
    <>
      <PageHeader title="Hours and location"><p className="min-h-7">{now && `${openStatus(now)}, Central Time.`}</p></PageHeader>
      <Photo eager name="studio" width={1600} height={710} sizes="100vw" alt="A bright rehab studio with wooden exercise equipment and plants" className="h-56 w-full object-cover sm:h-96" />
      <div className="bg-white py-14 sm:py-20">
        <div className="wrap grid gap-14 md:grid-cols-2 lg:gap-24">
          <section aria-labelledby="hours">
            <h2 id="hours">Opening hours</h2>
            <div className="-mx-4 mt-5"><HoursTable hours={weekHours} today={now && weekday(now.day)} /></div>
            <p className="mt-5">We close on New Year's Day, Memorial Day, July 4, Labor Day, Thanksgiving and Christmas Day.</p>
          </section>
          <section aria-labelledby="find">
            <h2 id="find">Finding us</h2>
            <svg viewBox="0 0 480 270" className="mt-6 w-full bg-salt" role="img" aria-label="Made-up map: the clinic sits one block north of the river trail">
              <path d="M-20 214 C120 170 210 262 330 214 S470 190 510 206" fill="none" stroke="#B7CDCB" strokeWidth="54" />
              <g fill="none" stroke="#fff" strokeWidth="15"><path d="M-10 118 H500" /><path d="M-10 44 H500" /><path d="M96 -10 V170" /><path d="M250 -10 V280" /><path d="M396 -10 V166" /></g>
              <path d="M-20 172 C120 128 210 220 330 172 S470 148 510 164" fill="none" stroke="#0E3A46" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
              <path d="M290 82 L350 82" stroke="#0E3A46" strokeWidth="30" strokeLinecap="round" />
              <text x="320" y="88" textAnchor="middle" fontSize="17" fontWeight="600" fill="#fff">Fullbend</text>
              <text x="30" y="216" fontSize="17" fill="#0E3A46">River trail</text>
            </svg>
            <p className="mt-5">Fullbend is imaginary, so there is no street address. Picture a ground-floor clinic in East Austin, a block from the river trail, with free parking behind the building and a step-free entrance.</p>
          </section>
        </div>
      </div>
      <section className="wrap grid gap-10 py-14 sm:py-20 md:grid-cols-2 lg:gap-24" aria-labelledby="write">
        <div>
          <h2 id="write">Write to us</h2>
          <p className="mt-5 max-w-md">For anything that is not a booking. To set up a visit, <Link to="/book" className="link">choose a time online</Link>.</p>
          <p className="mt-5 max-w-md">Email: {site.email}<br />This address is fictional and does not receive mail.</p>
        </div>
        {done ? (
          <div role="status" className="self-start bg-white p-6 sm:p-9">
            <p className="font-serif text-3xl leading-tight">Thanks for trying the form</p>
            <p className="mt-3">This is a concept, so nothing was sent or charged. On a real site, your message would now be in the clinic's inbox.</p>
            <Button type="button" variant="outline" className="mt-6" onClick={() => setDone(false)}>Write another message</Button>
          </div>
        ) : (
          <FormProvider value={form.state}>
            <form {...form.props} className="space-y-5">
              <TextField label="Name" name="name" autoComplete="name" />
              <TextField label="Email" name="email" type="email" autoComplete="email" />
              <TextField label="Message" name="message" rows={4} />
              <Button>Send message</Button>
            </form>
          </FormProvider>
        )}
      </section>
    </>
  );
}
