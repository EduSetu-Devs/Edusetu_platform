import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { routeToView } from '../router/routes';
import { getPageTitle } from '../config/pageTitles';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Route-level accessibility housekeeping.
 *
 * - Keeps document.title in sync with the active view.
 * - Moves focus to <main> after a client-side navigation so keyboard and
 *   screen-reader users start at the new content instead of the old link.
 * - Scrolls to the top, respecting reduced-motion preferences.
 *
 * The first render is intentionally skipped: focus should stay wherever the
 * browser put it on initial load (usually the address bar).
 */
export const useRouteA11y = () => {
  const location = useLocation();
  const { view } = routeToView(location.pathname);
  const isFirstRender = useRef(true);

  useEffect(() => {
    document.title = `${getPageTitle(view)} · EduSetu`;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: true });
    }

    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [location.pathname, view]);
};
