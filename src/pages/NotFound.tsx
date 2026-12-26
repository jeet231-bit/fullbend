import { Link } from 'react-router';
import { PageHeader } from '../components/Layout.tsx';

export function NotFound() {
  return (
    <div className="min-h-[60vh]">
      <PageHeader title="This page doesn't bend that way">
        <p>There is nothing at this address. It may have moved, or the link has a typo.</p>
        <p className="actions mt-8"><Link to="/" className="btn">Go to the homepage</Link><Link to="/services" className="link">See services and prices</Link></p>
      </PageHeader>
    </div>
  );
}
