// A small web server for the tests. It serves the finished site from dist/ the
// way GitHub Pages does: /work/campusswap gives work/campusswap.html, and an
// unknown address gives 404.html. Playwright starts and stops it.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.argv[2]);

if (!existsSync(join(site, 'index.html'))) {
  console.error('There is no finished site in dist/ yet. Run "npm run build" first, or "npm test" for both.');
  process.exit(1);
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

const isFile = (path) => existsSync(path) && statSync(path).isFile();

createServer((request, response) => {
  // new URL() also removes any "../", so nobody can ask for files outside dist/.
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const found = [path, `${path}.html`, `${path}index.html`].map((name) => join(site, name)).find(isFile);

  const file = found ?? join(site, '404.html');
  const { size } = statSync(file);
  const headers = { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes' };

  // Browsers ask for a video piece by piece, like "bytes=1000-" for the rest of it.
  const piece = found && /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '');
  const start = piece ? Number(piece[1]) : 0;
  const end = piece?.[2] ? Math.min(Number(piece[2]), size - 1) : size - 1;

  headers['Content-Length'] = end - start + 1;
  if (piece) headers['Content-Range'] = `bytes ${start}-${end}/${size}`;

  response.writeHead(piece ? 206 : found ? 200 : 404, headers);
  if (request.method === 'HEAD') response.end();
  else createReadStream(file, { start, end }).pipe(response);
}).listen(port, '127.0.0.1');
