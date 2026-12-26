import { startTransition, StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App, preloadPage } from './App.tsx';
import './styles.css';

const root = document.getElementById('root')!;
const app = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;

void preloadPage(location.pathname).then(() => {
  // Built pages arrive with their HTML in place; the dev server sends an empty root.
  // As a transition, React wakes the page in short slices and never blocks a tap or scroll.
  if (root.firstElementChild) startTransition(() => { hydrateRoot(root, app); });
  else createRoot(root).render(app);
});
