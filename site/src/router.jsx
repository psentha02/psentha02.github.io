import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { legacyHashPath, parsePath } from '../../shared/routes.js';
import { pageMeta } from './meta.js';

const RouterContext = createContext(null);
export const useRouter = () => useContext(RouterContext);

export function Router({ initialPath, children }) {
  const [path, setPath] = useState(initialPath);

  const navigate = useCallback((to) => {
    if (to !== window.location.pathname) window.history.pushState(null, '', to);
    setPath(to);
    window.scrollTo(0, 0);
    // Move keyboard and screen reader users to the new page.
    requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    const legacy = legacyHashPath(window.location.hash);
    if (legacy) {
      window.history.replaceState(null, '', legacy);
      setPath(legacy);
    }
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => { document.title = pageMeta(path).title; }, [path]);

  return <RouterContext.Provider value={{ path, route: parsePath(path), navigate }}>{children}</RouterContext.Provider>;
}

/** Internal paths navigate in place; everything else is an ordinary link. */
export function Link({ href, onClick, children, ...rest }) {
  const { navigate } = useRouter();
  const internal = href.startsWith('/') && !/\.\w+$/.test(href);
  const external = /^https?:/.test(href);
  const handle = (e) => {
    onClick?.(e);
    if (!internal || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  };
  return <a href={href} onClick={handle} {...(external && { target: '_blank', rel: 'noreferrer' })} {...rest}>{children}</a>;
}
