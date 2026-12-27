import { coverage, trust } from '../../content.ts';

export function TrustStrip() {
  return (
    <section aria-label="Fullbend in numbers" className="bg-white">
      <div className="wrap py-8 lg:py-7">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
          {trust.map(t => (
            <div key={t.label} className="flex flex-col-reverse justify-end">
              <dt className="max-w-44 leading-snug text-faded">{t.label}</dt>
              <dd className="font-serif text-5xl leading-none">{t.value}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-7 flex flex-wrap gap-x-8 gap-y-2 border-t border-petrol/20 pt-4 font-medium">
          {coverage.map(c => <li key={c}>{c}</li>)}
          <li className="font-normal text-faded lg:ml-auto">Sample figures for a fictional clinic</li>
        </ul>
      </div>
    </section>
  );
}