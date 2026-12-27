import { Link } from 'react-router';
import { Figure } from '../components/Figure.tsx';
import { PageHeader } from '../components/Layout.tsx';
import { dayNames, serviceById, team } from '../content.ts';

export function Team() {
  return (
    <>
      <PageHeader title="Five people who watch how you move">
        <p>Pick someone by what hurts, or by the days they work. Everyone here is fictional, which is why their portraits are made of tape.</p>
      </PageHeader>
      <ul className="bg-white">
        {team.map((p, i) => (
          <li key={p.id} id={p.id} className="border-t border-petrol/15 md:grid md:grid-cols-2">
            <Figure person={p} className={`h-72 w-full md:h-full md:min-h-[26rem] ${i % 2 ? 'md:order-2' : ''}`} />
            <div className="px-5 py-10 sm:px-8 md:max-w-[38rem] md:px-12 md:py-14">
              <h2>{p.name}</h2>
              <p className="mt-2 text-lg font-medium">{p.role}</p>
              <p className="mt-5">{p.bio}</p>
              <dl className="mt-6 space-y-3">
                <div><dt className="font-semibold">Best for</dt><dd>{p.focus}</dd></div>
                <div><dt className="font-semibold">Offers</dt><dd>{p.services.map(id => serviceById(id)!.name).join(', ')}</dd></div>
                <div><dt className="font-semibold">Works</dt><dd>{Object.keys(p.hours).map(d => dayNames[Number(d)]).join(', ')}</dd></div>
              </dl>
              <Link to={`/book?with=${p.id}`} className="btn mt-8">Book with {p.first}</Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
