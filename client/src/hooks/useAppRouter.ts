import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  routeToView,
  viewToPath,
  adminTabToPath,
  ROLE_HOME_VIEW,
  type AdminTab,
  type AppView,
  type UserRole
} from '../router/routes';

/**
 * View-oriented navigation adapter over React Router.
 *
 * The app's components navigate by view name (`onNavigate('student-dashboard')`),
 * so this hook keeps that stable API while delegating history and back/forward
 * handling to React Router's useNavigate/useLocation.
 */
export const useAppRouter = () => {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const route = routeToView(location.pathname);

  const pushPath = useCallback((path: string) => {
    routerNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [routerNavigate]);

  const navigate = useCallback((view: AppView) => {
    pushPath(viewToPath[view] ?? '/');
  }, [pushPath]);

  const navigateToTutor = useCallback((tutorId: string | number) => {
    pushPath(`/tutor/${tutorId}`);
  }, [pushPath]);

  const navigateToClassroom = useCallback((sessionId: string | number) => {
    pushPath(`/classroom/${sessionId}`);
  }, [pushPath]);

  const navigateAdmin = useCallback((tab: AdminTab) => {
    pushPath(adminTabToPath[tab] ?? '/admin');
  }, [pushPath]);

  const navigateToRoleHome = useCallback((role: UserRole) => {
    navigate(ROLE_HOME_VIEW[role] ?? 'profile');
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
