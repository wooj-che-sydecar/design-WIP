import { useEffect, useState } from 'react';
import { LEGACY_SCREEN_MAP } from './routes.js';

/* Tiny hash router. URL shape: site.com/#/foundations/color
   - useHashRoute() returns the current path (without the leading "#").
   - navigate(path) updates the URL; the router subscribes to hashchange.
   - Also resolves legacy ?screen= deep links to the new hash space on first
     load, so the existing smoke test and any bookmarks keep working. */

function readPath() {
  const raw = window.location.hash || '';
  return raw.startsWith('#') ? raw.slice(1) || '/' : '/';
}

export function navigate(path) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  // setting hash fires hashchange; subscribers re-render.
  window.location.hash = clean;
}

export function useHashRoute() {
  const [path, setPath] = useState(readPath);

  useEffect(() => {
    // One-shot: translate ?screen=… into a hash route on first load.
    const legacy = new URLSearchParams(window.location.search).get('screen');
    if (legacy) {
      const dest = LEGACY_SCREEN_MAP[legacy.toLowerCase()];
      if (dest) {
        // Strip the query param so the URL stays clean after the redirect.
        const url = new URL(window.location.href);
        url.searchParams.delete('screen');
        history.replaceState(null, '', url.pathname + url.search);
        navigate(dest);
        return;
      }
    }
    if (!window.location.hash) navigate('/');
  }, []);

  useEffect(() => {
    const onChange = () => setPath(readPath());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return path;
}
