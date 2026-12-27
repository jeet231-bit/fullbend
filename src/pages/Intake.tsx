import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Agree, check, Choices, formatDate, formatPhone, FormProvider, Scale, TextField, useForm } from '../components/Forms.tsx';
import { PageHeader } from '../components/Layout.tsx';
import { Button } from '../components/ui/button.tsx';
import { regions } from '../content.ts';
import { useClinicNow } from '../lib/hooks.ts';
import { formatDay } from '../lib/schedule.ts';

const conditions = ['High blood pressure', 'Heart condition', 'Diabetes', 'Osteoporosis', 'Cancer, now or in the past', 'Blood clots', 'Pacemaker or implant', 'Pregnant or recently gave birth', 'Adhesive or latex allergy', 'None of these'];

const sample = {
  firstName: 'Sam', lastName: 'Sample', birthday: '04/12/1988', phone: '(555) 555-0100', email: 'sam@example.com',
  contactName: 'Alex Sample', contactRelation: 'Spouse', contactPhone: '(555) 555-0101', payment: 'HSA or FSA card', superbill: 'Yes',
  areas: ['Knee'], pain: '4', started: 'Six weeks ago, after a trail race', goal: 'Running the lake loop without stopping',
  conditions: ['None of these'], medications: 'Ibuprofen now and then', consent: 'yes', signature: 'Sam Sample',
};

const rules = {
  firstName: check.filled('Enter your first name.'),
  lastName: check.filled('Enter your last name.'),
  birthday: check.birthday,
  phone: check.phone,
  email: check.email,
  contactName: check.filled('Enter the name of someone we can call.'),
  contactPhone: check.phone,
  payment: check.filled('Choose how you plan to pay.'),
  areas: check.filled('Choose at least one area.'),
  pain: check.filled('Choose a number from 0 to 10.'),
  conditions: check.filled('Choose any that apply, or "None of these".'),
  consent: check.filled('Check the box to agree to treatment.'),
  signature: check.filled('Type your full name to sign.'),
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 py-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
      <h2 className="!text-3xl">{title}</h2>
      <div className="grid gap-6 sm:grid-cols-2 sm:[&>fieldset]:col-span-2">{children}</div>
    </section>
  );
}

export function Intake() {
  const now = useClinicNow();
  const heading = useRef<HTMLHeadingElement>(null);
  const [done, setDone] = useState(false);
  const form = useForm(rules, () => setDone(true));
  useEffect(() => {
    if (!done) return;
    scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [done]);

  if (done) return (
    <div className="wrap min-h-[60vh] py-14 sm:py-24">
      <h1 ref={heading} tabIndex={-1} className="max-w-3xl">That's the form done</h1>
      <p className="mt-6 max-w-xl text-lg">This is a concept, so nothing was sent or charged, and your answers were not saved. At a real clinic, your therapist would read them before you arrive.</p>
      <p className="actions mt-8"><Link to="/book" className="btn">Book a visit</Link><Link to="/" className="link">Back to the homepage</Link></p>
    </div>
  );

  const count = Object.keys(form.errors).length;
  return (
    <>
      <PageHeader title="New patient form">
        <p>About five minutes. This is a concept site, so please use made-up answers. Nothing you type leaves this page.</p>
        <Button type="button" variant="outline" className="mt-6 text-base" onClick={() => form.fill(sample)}>Fill with sample answers</Button>
      </PageHeader>
      <FormProvider value={form.state}>
      <form key={form.formKey} {...form.props} className="bg-white">
        <div className="wrap divide-y divide-petrol/20 py-4">
          <Section title="About you">
            <TextField label="Legal first name" name="firstName" autoComplete="given-name" />
            <TextField label="Legal last name" name="lastName" autoComplete="family-name" />
            <TextField label="Date of birth" name="birthday" inputMode="numeric" placeholder="MM/DD/YYYY" onInput={formatDate} />
            <TextField label="Mobile phone" name="phone" type="tel" autoComplete="tel-national" onInput={formatPhone} />
            <TextField label="Email" name="email" type="email" autoComplete="email" className="sm:col-span-2" />
          </Section>
          <Section title="Emergency contact">
            <TextField label="Their name" name="contactName" />
            <TextField label="Relationship to you" name="contactRelation" optional />
            <TextField label="Their phone" name="contactPhone" type="tel" onInput={formatPhone} />
          </Section>
          <Section title="Payment and referral">
            <Choices legend="How will you pay?" name="payment" options={['Credit or debit card', 'HSA or FSA card']} />
            <Choices legend="Would you like a superbill to send to your insurer? (optional)" name="superbill" options={['Yes', 'No']} />
            <TextField label="Referring doctor or provider" name="referral" optional className="sm:col-span-2" />
          </Section>
          <Section title="What brings you in">
            <Choices legend="Where is the problem?" name="areas" many options={[...regions.map(r => r.name), 'Hip', 'Pelvic floor', 'Somewhere else']} />
            <Scale legend="How bad is it on a normal day?" name="pain" hint="0 is no pain. 10 is the worst you can imagine." />
            <TextField label="When did it start?" name="started" optional />
            <TextField label="What do you want to get back to?" name="goal" optional />
          </Section>
          <Section title="Health history">
            <Choices legend="Do any of these apply to you?" name="conditions" many options={conditions} />
            <TextField label="Medications you take" name="medications" rows={2} optional className="sm:col-span-2" />
          </Section>
          <Section title="Consent">
            <Agree name="consent" className="sm:col-span-2">I agree to be evaluated and treated, and I understand I can stop at any time.</Agree>
            <TextField label="Type your full name to sign" name="signature" />
            <div><p className="mb-1.5 font-medium">Date</p><p className="flex min-h-12 items-center">{now && formatDay(now.day, { month: '2-digit', day: '2-digit', year: 'numeric' })}</p></div>
            <div className="sm:col-span-2">
              <p role="alert" className="mb-4 font-medium text-error empty:hidden">{count > 0 && `${count === 1 ? 'One answer needs' : `${count} answers need`} another look, marked above.`}</p>
              <Button>Finish the form</Button>
            </div>
          </Section>
        </div>
      </form>
      </FormProvider>
    </>
  );
}
