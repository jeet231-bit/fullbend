import { Link } from 'react-router';
import { PageHeader } from '../components/Layout.tsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion.tsx';
import { faqs } from '../content.ts';

export function Faq() {
  return (
    <>
      <PageHeader title="Questions people ask before they book" />
      <div className="bg-white py-10 sm:py-16">
        <div className="wrap">
          <Accordion type="multiple" defaultValue={[faqs[0].q]} className="max-w-3xl">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent still={i === 0}>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <p className="actions mt-12"><Link to="/book" className="btn">Book a visit</Link><Link to="/contact" className="link">Ask something else</Link></p>
        </div>
      </div>
    </>
  );
}
