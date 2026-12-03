import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { routeToView, viewToPath, adminTabToPath, ROLE_HOME_VIEW } from '../router/routes';

/**
 * View-oriented navigation adapter over React Router.
 *
 * The app's components navigate by view name (`onNavigate('student-dashboard')`),
 * so this hook keeps that stable API while delegating history and back/forward
 * handling to React Router's useNavigate/useLocation. Swapping the custom
 * History API for the router means deep links, browser back/forward and the
 * route table all share one source of truth (`location.pathname`).
 */
export const useAppRouter = () => {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const route = routeToView(location.pathname);

  const pushPath = useCallback((path) => {
    routerNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [routerNavigate]);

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
