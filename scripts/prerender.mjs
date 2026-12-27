// Writes one finished HTML file per route, plus 404.html, from the server build.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, 'dist'), ssr = join(root, 'dist-ssr');
const { render, pages, notFoundMeta, site } = await import(pathToFileURL(join(ssr, 'entry-server.js')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const manifest = JSON.parse(readFileSync(join(dist, '.vite', 'manifest.json'), 'utf8'));
const pageFiles = { '/': 'Home', '/services': 'Services', '/team': 'Team', '/book': 'Book', '/intake': 'Intake', '/faq': 'Faq', '/contact': 'Contact', '/404': 'NotFound' };

/** A page's script and everything it needs, so the browser fetches them all at once. */
function scripts(key, seen = new Set()) {
  if (seen.has(key)) return [];
  seen.add(key);
  return [manifest[key].file, ...(manifest[key].imports ?? []).flatMap(k => scripts(k, seen))];
}
const entry = new Set(scripts('index.html'));
const fonts = readdirSync(join(dist, 'assets')).filter(f => f.endsWith('.woff2'));

async function write(file, meta, found) {
  const url = site.url + meta.path;
  const head = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}" />`,
    found ? `<link rel="canonical" href="${url}" />` : '<meta name="robots" content="noindex" />',
    ...fonts.map(f => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`),
    ...scripts(`src/pages/${pageFiles[meta.path]}.tsx`).filter(f => !entry.has(f)).map(f => `<link rel="modulepreload" href="/${f}" crossorigin />`),
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${site.name}" />`,
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${site.url}/share.png" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="Hands around a bent knee, beside the words Get back the movement you stopped trusting" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ');
  const body = await render(meta.path);
  const html = template.replace('<!--head-->', () => head).replace('<!--app-->', () => body);
  writeFileSync(join(dist, file), html);
}

for (const page of pages) await write(page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`, page, true);
await write('404.html', notFoundMeta, false);
rmSync(ssr, { recursive: true });
rmSync(join(dist, '.vite'), { recursive: true });
console.log(`Prerendered ${pages.length} pages and 404.html`);
