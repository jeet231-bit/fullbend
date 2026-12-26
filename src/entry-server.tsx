import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './App.tsx';

export { notFoundMeta, pages, site } from './content.ts';

export const render = (path: string) =>
  renderToString(<StrictMode><StaticRouter location={path}><App /></StaticRouter></StrictMode>);
