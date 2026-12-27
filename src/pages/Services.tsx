import { Link } from 'react-router';
import { PageHeader } from '../components/Layout.tsx';
import { Photo } from '../components/Photo.tsx';
import { services } from '../content.ts';

const groups = [
  { id: 'therapy', name: 'Physical therapy', photo: 'band', alt: 'A therapist guiding a resistance band exercise' },
  { id: 'wellness', name: 'Recovery and wellness', photo: 'massage', alt: 'Two hands working on a patient\'s upper back' },
] as const;

export function Services() {
  return (
    <>
      <PageHeader title="Services and prices">
        <p>One price per visit, paid at the visit. New here? Book the first visit and evaluation, and we will work out the rest together.</p>
      </PageHeader>
      <div className="bg-white py-14 sm:py-20">
        <div className="wrap space-y-16">
          {groups.map(group => (
            <section key={group.id} aria-labelledby={group.id}>
              <div className="grid gap-6 md:grid-cols-[1fr_1.4fr] md:items-end md:gap-12">
                <h2 id={group.id} className="order-1 md:order-none">{group.name}</h2>
                <Photo name={group.photo} alt={group.alt} width={1200} height={673} sizes="(min-width: 768px) 42rem, 92vw" className="w-full" />
              </div>
              <ul className="mt-8 divide-y divide-petrol/20 border-t border-petrol">
                {services.filter(s => s.group === group.name).map(s => (
                  <li key={s.id} id={s.id} className="grid gap-x-10 gap-y-4 py-7 md:grid-cols-[1fr_9rem_9rem] md:items-start">
                    <div className="max-w-xl">
                      <h3>{s.name}</h3>
                      <p className="mt-1.5 font-medium">{s.line}</p>
                      <p className="mt-1.5">{s.detail}</p>
                    </div>
                    <p className="flex items-baseline gap-3 md:block md:text-right"><span className="font-serif text-4xl leading-none">${s.price}</span> <span className="md:block">{s.minutes} minutes</span></p>
                    <Link to={`/book?service=${s.id}`} className="btn btn-line justify-self-start md:justify-self-end">Book this<span className="sr-only">: {s.name}</span></Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <section className="wrap py-14 sm:py-20">
        <h2>Paying for your visit</h2>
        <p className="mt-4 max-w-xl">We take credit cards, debit cards, and HSA or FSA cards. Ask for a superbill if you plan to claim from your insurer.</p>
        <p className="mt-5"><Link to="/faq" className="link">Read about insurance and HSA cards</Link></p>
      </section>
    </>
  );
}
