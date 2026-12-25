import { profile } from '../content/profile.js';

export const PAGES = ['about', 'work', 'projects', 'contact', 'chat'];

export const SITE_PATHS = [
  '/',
  ...PAGES.map((p) => `/${p}/`),
  ...profile.projects.map((p) => `/projects/${p.slug}/`),
];

const withSlash = (path) => (path.endsWith('/') ? path : `${path}/`);

/** '/projects/hunch' → { page: 'projects', slug: 'hunch' }, unknown → { page: 'notFound' } */
export function parsePath(pathname) {
  const path = withSlash(pathname.replace(/index\.html$/, ''));
  if (!SITE_PATHS.includes(path)) return { page: 'notFound' };
  const [page = 'home', slug] = path.split('/').filter(Boolean);
  return slug ? { page, slug } : { page };
}

/** Old site URLs looked like '/#/about'. Returns the new path, or null. */
export function legacyHashPath(hash) {
  const page = hash.replace(/^#\/?/, '');
  return PAGES.includes(page) ? `/${page}/` : null;
}
