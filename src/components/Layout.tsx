import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Button } from './ui/button.tsx';
import { notFoundMeta, pages, site } from '../content.ts';

const loadMenu = () => import('./MobileMenu.tsx');
const MobileMenu = lazy(loadMenu);

const nav = [
  { to: '/services', label: 'Services' },
  { to: '/team', label: 'Team' },
  { to: '/intake', label: 'New patients' },
  { to: '/faq', label: 'Questions' },
  { to: '/contact', label: 'Hours and location' },
];

function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-display text-2xl font-bold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true" fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 6 L20 14 L9 27" stroke="currentColor" />
        <path d="M13.5 10 L20 14 L16 18.7" stroke="#FF7A9C" />
      </svg>
      {site.name}
    </span>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const [menuNeeded, setMenuNeeded] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const shown = useRef<string | null>(null);

  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/';
    const meta = pages.find(p => p.path === path) ?? notFoundMeta;
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', site.url + path);
    setOpen(false);
    // Leave the scroll position alone on the first page; the browser has already set it.
    const before = shown.current;
    shown.current = pathname + hash;
    if (before === null || before === shown.current) return;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else {
      scrollTo(0, 0);
      document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    }
  }, [pathname, hash]);

  return (
    <>
      <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:px-6 focus:py-3">Skip to content</a>
      <aside aria-label="About this site" className="on-dark bg-petrol px-5 py-2 text-center text-sm leading-snug text-white">
        {site.name} is a concept site designed and built by{' '}
        <a href={site.authorUrl} className="font-semibold underline underline-offset-2">{site.author}</a>. It's not a real business.
      </aside>
      <header className="sticky top-0 z-40 bg-salt">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <Link to="/" className="flex" aria-label={`${site.name} home`}><Logo /></Link>
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {nav.map(item => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `py-2 font-medium decoration-pink decoration-[3px] underline-offset-8 hover:underline ${isActive ? 'underline' : ''}`}>{item.label}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/book" className="btn btn-small">Book a visit</Link>
            <Button ref={menuButton} type="button" variant="ghost" size="icon" className="lg:hidden" aria-haspopup="dialog" aria-expanded={open} aria-label="Open menu" onPointerDown={() => void loadMenu()} onClick={() => { setMenuNeeded(true); setOpen(true); }}>
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true"><path d="M3 8 H21 M3 16 H21" /></svg>
            </Button>
          </div>
        </div>
      </header>
      {menuNeeded && <Suspense><MobileMenu items={nav} open={open} setOpen={setOpen} button={menuButton} /></Suspense>}
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <footer className="on-dark bg-petrol py-14 text-white">
        <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm">Physical therapy and wellness in {site.city}. The clinic, its staff and its contact details are fictional.</p>
          </div>
          <ul>
            {nav.map(item => <li key={item.to}><Link to={item.to} className="inline-block py-1.5 hover:underline">{item.label}</Link></li>)}
          </ul>
          <div className="space-y-2 py-1.5">
            <p>Monday to Thursday, 7 AM to 7 PM</p>
            <p>Friday, 7 AM to 5 PM</p>
            <p>Saturday, 8 AM to 1 PM</p>
            <p>All times are Central.</p>
          </div>
        </div>
      </footer>
    </>
  );
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="wrap pb-10 pt-12 sm:pb-14 sm:pt-20">
      <h1 tabIndex={-1} className="max-w-3xl">{title}</h1>
      {children && <div className="mt-5 max-w-2xl text-lg">{children}</div>}
    </div>
  );
}

export function HoursTable({ hours, today }: { hours: { day: string; text: string }[]; today: number | null }) {
  return (
    <table className="w-full text-left">
      <caption className="sr-only">Opening hours, Central Time</caption>
      <tbody>
        {hours.map((row, i) => (
          <tr key={row.day} className={today === (i + 1) % 7 ? 'font-semibold text-petrol [&>*]:bg-pink' : ''}>
            <th scope="row" className="rounded-l-full py-2 pl-4 font-medium">{row.day}</th>
            <td className="rounded-r-full py-2 pr-4 text-right tabular-nums">{row.text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
