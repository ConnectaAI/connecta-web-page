export type Lang = 'es' | 'en';

export const SITE_URL = 'https://connecta.gt';
export const LANGS: Lang[] = ['es', 'en'];

// Spanish is the default language and lives at the root; English lives
// under /en. `indexable: false` pages would be served client-side only.
export const PAGES = [
  { path: '/', key: 'home', indexable: true },
  { path: '/business', key: 'business', indexable: true },
  { path: '/privacidad', key: 'privacy', indexable: true },
  { path: '/terminos', key: 'terms', indexable: true },
] as const;

export type Page = (typeof PAGES)[number];

function trimSlash(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
}

export function langFromPath(pathname: string): Lang {
  const p = trimSlash(pathname);
  return p === '/en' || p.startsWith('/en/') ? 'en' : 'es';
}

// '/en/business/' -> '/business'
export function stripLang(pathname: string): string {
  const p = trimSlash(pathname).replace(/^\/en(?=\/|$)/, '');
  return p || '/';
}

// GitHub Pages serves directories with a trailing slash. Keep links, the
// prerendered paths, canonicals and sitemap entries identical.
export function localizedPath(pathname: string, lng: Lang): string {
  const base = stripLang(pathname);
  return (lng === 'en' ? '/en' : '') + (base === '/' ? '/' : `${base}/`);
}

export function pageForPath(pathname: string): Page | undefined {
  const base = stripLang(pathname);
  return PAGES.find((p) => p.path === base);
}

export function absoluteUrl(pathname: string, lng: Lang): string {
  return SITE_URL + localizedPath(pathname, lng);
}
