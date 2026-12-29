// Pre-renders every indexable route in both languages into static HTML so
// GitHub Pages serves real pages (HTTP 200) with content and per-page meta.
// Runs after `vite build` (client) and `vite build --ssr` (dist/server).
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const { render, shellHead, PAGES, urlFor, absoluteUrl } = await import(
  pathToFileURL(join(dist, 'server/entry-server.js')).href
);
const template = await readFile(join(dist, 'index.html'), 'utf8');

const fill = (html, head, lng) =>
  template
    .replace('<!--app-head-->', head)
    .replace('<!--app-html-->', html)
    .replace(/<html lang="[^"]*"/, `<html lang="${lng}"`);

const urls = [];
for (const page of PAGES.filter((p) => p.indexable)) {
  for (const lng of ['es', 'en']) {
    const path = urlFor(page.path, lng);
    const { html, head } = render(path);
    const file = join(dist, path === '/' ? '' : path, 'index.html');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, fill(html, head, lng));
    urls.push({ page, lng });
    console.log(`prerendered ${path === '/' ? '/' : path + '/'}`);
  }
}

// Shell for unknown routes
await writeFile(join(dist, '404.html'), fill('', shellHead(), 'es'));

// Keep shared product links working on GitHub Pages, including section anchors.
for (const lng of ['es', 'en']) {
  const dir = join(dist, urlFor('/medassistant', lng));
  const target = absoluteUrl('/business', lng);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), `<!doctype html>
<html lang="${lng}">
<meta charset="utf-8">
<title>Connecta Business</title>
<link rel="canonical" href="${target}">
<script>location.replace("${target}" + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
<a href="${target}">Connecta Business</a>
</html>`);
}

const entries = urls
  .map(({ page, lng }) => {
    const alts = ['es', 'en']
      .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absoluteUrl(page.path, l)}" />`)
      .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(page.path, 'es')}" />`)
      .join('\n');
    return `  <url>\n    <loc>${absoluteUrl(page.path, lng)}</loc>\n${alts}\n  </url>`;
  })
  .join('\n');
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`,
);

await rm(join(dist, 'server'), { recursive: true, force: true });
