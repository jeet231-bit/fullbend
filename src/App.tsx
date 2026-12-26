import { Suspense, type ComponentType } from 'react';
import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout.tsx';

/**
 * Each page is its own download. preload() lets the first page be fetched before React starts, so
 * the prebuilt HTML is never swapped for a loading state.
 */
function page(load: () => Promise<ComponentType>) {
  let Loaded: ComponentType | null = null;
  let pending: Promise<void> | null = null;
  const preload = () => (pending ??= load().then(component => { Loaded = component; }));
  function Page() {
    if (!Loaded) throw preload();
    return <Loaded />;
  }
  return { Page, preload };
}

const routes = {
  '/': page(() => import('./pages/Home.tsx').then(m => m.Home)),
  '/services': page(() => import('./pages/Services.tsx').then(m => m.Services)),
  '/team': page(() => import('./pages/Team.tsx').then(m => m.Team)),
  '/book': page(() => import('./pages/Book.tsx').then(m => m.Book)),
  '/intake': page(() => import('./pages/Intake.tsx').then(m => m.Intake)),
  '/faq': page(() => import('./pages/Faq.tsx').then(m => m.Faq)),
  '/contact': page(() => import('./pages/Contact.tsx').then(m => m.Contact)),
  '*': page(() => import('./pages/NotFound.tsx').then(m => m.NotFound)),
};

export const preloadPage = (pathname: string) =>
  (routes[(pathname.replace(/\/+$/, '') || '/') as keyof typeof routes] ?? routes['*']).preload();

export function App() {
  return (
    <Layout>
      <Suspense>
        <Routes>
          {Object.entries(routes).map(([path, { Page }]) => <Route key={path} path={path} element={<Page />} />)}
        </Routes>
      </Suspense>
    </Layout>
  );
}
