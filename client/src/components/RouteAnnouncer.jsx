import React from 'react';
import { useLocation } from 'react-router';
import { routeToView } from '../router/routes';
import { getPageTitle } from '../config/pageTitles';

/**
 * Announces client-side route changes to screen readers.
 *
 * The visual chrome changes instantly on navigation; without this live region
 * a screen-reader user gets no signal that the page content was replaced.
 */
const RouteAnnouncer = () => {
  const location = useLocation();
  const { view } = routeToView(location.pathname);

  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only" data-testid="route-announcer">
      {getPageTitle(view)}
    </div>
  );
};

export default RouteAnnouncer;
