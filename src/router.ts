import { useEffect, useState } from 'react';

/**
 * Minimal hash router. Routes are plain names (#belajar, #bermain-cocok) so links
 * can be shared and bookmarked. Replace with a full router when the app grows.
 */
export type RouteName = string;
export const DEFAULT_ROUTE = 'beranda';

function current(): RouteName {
  const h = window.location.hash.replace(/^#/, '');
  return h || DEFAULT_ROUTE;
}

export function useRoute(): RouteName {
  const [route, setRoute] = useState<RouteName>(current);
  useEffect(() => {
    const onChange = () => setRoute(current());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(route: RouteName) {
  if (current() === route) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = route;
}

export const href = (route: RouteName) => `#${route}`;
