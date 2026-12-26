// Serves dist/ the way vercel.json does: listed routes, trailing-slash redirects and a real 404.
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, 'dist');
const { rewrites } = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const zipped = new Set(['.html', '.js', '.css', '.svg', '.txt']);
const port = Number(process.env.PORT ?? 4173);

createServer((req, res) => {
  const { pathname, search } = new URL(req.url, 'http://localhost');
  if (pathname !== '/' && pathname.endsWith('/')) {
    res.writeHead(308, { Location: pathname.replace(/\/+$/, '') + search }).end();
    return;
  }
  const target = pathname === '/' ? '/index.html' : rewrites.find(r => r.source === pathname)?.destination ?? pathname;
  let file = normalize(join(dist, target)), status = 200;
  if (!file.startsWith(dist) || !extname(file) || !existsSync(file)) {
    file = join(dist, '404.html');
    status = 404;
  }
  const ext = extname(file), zip = zipped.has(ext), body = readFileSync(file);
  res.writeHead(status, {
    'Content-Type': types[ext] ?? 'application/octet-stream',
    'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    ...(zip && { 'Content-Encoding': 'gzip' }),
  });
  res.end(zip ? gzipSync(body) : body);
}).listen(port, 'localhost', () => console.log(`http://localhost:${port}`));
