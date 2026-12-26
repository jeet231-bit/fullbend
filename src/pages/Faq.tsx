import { Link } from 'react-router';
import { PageHeader } from '../components/Layout.tsx';
import { faqs } from '../content.ts';

export function Faq() {
  return (
    <>
      <PageHeader title="Questions people ask before they book" />
      <div className="bg-white py-10 sm:py-16">
        <div className="wrap">
          <div className="max-w-3xl divide-y-2 divide-salt">
            {faqs.map((f, i) => (
              <details key={f.q} className="faq" open={i === 0}>
                <summary className="py-5"><h2 className="!text-xl !leading-snug">{f.q}</h2></summary>
                <p className="max-w-2xl pb-7">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="actions mt-12"><Link to="/book" className="btn">Book a visit</Link><Link to="/contact" className="link">Ask something else</Link></p>
        </div>
      </div>
    </>
  );
}
