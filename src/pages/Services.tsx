import { Link } from 'react-router';
import { PageHeader } from '../components/Layout.tsx';
import { services } from '../content.ts';

const groups = [
  { id: 'therapy', name: 'Physical therapy' },
  { id: 'wellness', name: 'Recovery and wellness' },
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
              <h2 id={group.id}>{group.name}</h2>
              <ul className="mt-6 divide-y-2 divide-salt border-t-2 border-petrol">
                {services.filter(s => s.group === group.name).map(s => (
                  <li key={s.id} id={s.id} className="grid gap-x-10 gap-y-4 py-7 md:grid-cols-[1fr_9rem_9rem] md:items-start">
                    <div className="max-w-xl">
                      <h3>{s.name}</h3>
                      <p className="mt-1.5 font-medium">{s.line}</p>
                      <p className="mt-1.5">{s.detail}</p>
                    </div>
                    <p className="flex items-baseline gap-3 md:block md:text-right"><span className="font-display text-3xl font-semibold">${s.price}</span> <span className="md:block">{s.minutes} minutes</span></p>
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
