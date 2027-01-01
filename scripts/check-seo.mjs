import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Check the published files independently of the React route and head helpers.
const site = 'https://connecta.gt';
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.ok(urls.includes(site + '/'));
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URL');
const titles = new Set();
const descriptions = new Set();

for (const url of urls) {
  const { origin, pathname } = new URL(url);
  assert.equal(origin, site);
  assert.ok(pathname.endsWith('/'), url);
  const html = await readFile(join('dist', pathname, 'index.html'), 'utf8');
  const lang = pathname.startsWith('/en/') ? 'en' : 'es';
  const base = pathname.replace(/^\/en\//, '/');
  assert.ok(html.includes(`<html lang="${lang}">`), url);
  assert.equal(html.match(/<h1\b/g)?.length, 1, url);
  assert.ok(html.includes(`<link rel="canonical" href="${url}"`), url);
  assert.ok(!html.includes('noindex'), url);
  for (const [code, path] of [['es', base], ['en', '/en' + base], ['x-default', base]]) {
    assert.ok(html.includes(`hreflang="${code}" href="${site}${path}"`), url);
    assert.ok(urls.includes(site + path), path);
  }
  for (const [, path] of html.matchAll(/<a\b[^>]* href="(\/[^"#?]*)/g)) {
    assert.ok(urls.includes(site + path), `${url} links to noncanonical ${path}`);
  }
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), `Missing or duplicate title on ${url}`);
  assert.ok(description && !descriptions.has(description), `Missing or duplicate description on ${url}`);
  titles.add(title);
  descriptions.add(description);

  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert.ok(image?.startsWith(site + '/social/'), url);
  assert.ok(html.includes(`name="twitter:image" content="${image}"`), url);
  const png = await readFile(join('dist', new URL(image).pathname));
  assert.equal(png.toString('ascii', 1, 4), 'PNG', image);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], image);

  const json = html.match(/<script[^>]+type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
  const schema = json && JSON.parse(json);
  if (base === '/') {
    assert.deepEqual(schema?.['@graph']?.map((node) => node['@type']), ['Organization', 'WebSite'], url);
  } else if (base === '/business/') {
    assert.equal(schema?.['@type'], 'SoftwareApplication', url);
    assert.equal(schema.url, url);
    assert.equal(schema.inLanguage, lang);
  }
}
assert.match(await readFile('dist/404.html', 'utf8'), /name="robots" content="noindex/);
console.log(`SEO checks passed for ${urls.length} prerendered pages.`);
