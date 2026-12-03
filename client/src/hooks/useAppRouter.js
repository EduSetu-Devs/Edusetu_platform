import { useState, useEffect, useCallback } from 'react';
import { routeToView, viewToPath, adminTabToPath, ROLE_HOME_VIEW } from '../router/routes';

/**
 * Custom hook encapsulating client-side History API routing (SRP).
 */
export const useAppRouter = () => {
  const [route, setRoute] = useState(() => routeToView(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => setRoute(routeToView(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const pushPath = useCallback((path) => {
    window.history.pushState({}, '', path);
    setRoute(routeToView(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigate = useCallback((view) => {
    pushPath(viewToPath[view] || '/');
  }, [pushPath]);

  const navigateToTutor = useCallback((tutorId) => {
    pushPath(`/tutor/${tutorId}`);
  }, [pushPath]);

  const navigateToClassroom = useCallback((sessionId) => {
    pushPath(`/classroom/${sessionId}`);
  }, [pushPath]);

  const navigateAdmin = useCallback((tab) => {
    pushPath(adminTabToPath[tab] || adminTabToPath.overview);
  }, [pushPath]);

  const navigateToRoleHome = useCallback((role) => {
    navigate(ROLE_HOME_VIEW[role] || 'profile');
  }, [navigate]);

  return {
    route,
    currentView: route.view,
    adminTab: route.adminTab,
    navigate,
    navigateToTutor,
    navigateToClassroom,
    navigateAdmin,
    navigateToRoleHome
  };
};
