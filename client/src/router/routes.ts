/**
 * Declarative route registry and path/view mappers (SRP & OCP).
 *
 * This module is the single source of truth for how URLs map to views.
 * React Router consumes STATIC_ROUTE_ENTRIES for <Routes>, while
 * useAppRouter uses routeToView for the app's view-name navigation API.
 */

export type UserRole = 'student' | 'teacher' | 'parent' | 'school' | 'admin';

export type AdminTab =
  | 'overview'
  | 'users'
  | 'students'
  | 'teachers'
  | 'parents'
  | 'classes'
  | 'sections'
  | 'subjects'
  | 'tutors'
  | 'analytics'
  | 'notifications'
  | 'settings';

export const viewToPath = {
  home: '/',
  login: '/login',
  'login-admin': '/login/admin',
  register: '/register',
  profile: '/profile',
  terms: '/terms',
  privacy: '/privacy',
  'student-dashboard': '/student',
  'student-attendance': '/student/attendance',
  'student-homework': '/student/homework',
  'student-marks': '/student/marks',
  'student-classes': '/student/classes',
  'student-ai': '/student/ai',
  'teacher-dashboard': '/teacher',
  'teacher-students': '/teacher/students',
  'teacher-classes': '/teacher/classes',
  'teacher-ai': '/teacher/ai',
  'teacher-attendance': '/teacher/attendance',
  'teacher-homework': '/teacher/homework',
  'teacher-marks': '/teacher/marks',
  'teacher-messages': '/teacher/messages',
  'teacher-tutor-profile': '/teacher/tutor-profile',
  'teacher-tutor-requests': '/teacher/tutor-requests',
  'my-tutor-requests': '/my-tutor-requests',
  'my-bookings': '/my-bookings',
  'admin-marketplace': '/admin/marketplace',
  'find-tutors': '/find-tutor',
  'compare-tutors': '/compare-tutors',
  'school-portal': '/school',
  'parent-dashboard': '/parent',
  'parent-messages': '/parent/messages',
  'parent-learning': '/parent/learning',
  'parent-ai': '/parent/ai',
  'admin-dashboard': '/admin'
} as const;

export type AppView = keyof typeof viewToPath;

export const ROLE_HOME_VIEW: Record<UserRole, AppView> = {
  student: 'student-dashboard',
  teacher: 'teacher-dashboard',
  parent: 'parent-dashboard',
  school: 'school-portal',
  admin: 'admin-dashboard'
};

export const adminTabToPath: Partial<Record<AdminTab, string>> = {
  overview: '/admin',
  users: '/admin/users',
  students: '/admin/students',
  teachers: '/admin/teachers',
  parents: '/admin/parents',
  classes: '/admin/classes',
  sections: '/admin/sections',
  subjects: '/admin/subjects',
  tutors: '/admin/tutors',
  analytics: '/admin/analytics'
};

export const EXACT_PATH_ROUTES: Record<string, AppView> = {
  '/login/admin': 'login-admin',
  '/login': 'login',
  '/register': 'register',
  '/terms': 'terms',
  '/privacy': 'privacy',
  '/profile': 'profile',
  '/admin/marketplace': 'admin-marketplace',
  '/admin': 'admin-dashboard',
  '/student': 'student-dashboard',
  '/student/classes': 'student-classes',
  '/student/ai': 'student-ai',
  '/teacher': 'teacher-dashboard',
  '/teacher/classes': 'teacher-classes',
  '/teacher/ai': 'teacher-ai',
  '/teacher/tutor-profile': 'teacher-tutor-profile',
  '/teacher/tutor-requests': 'teacher-tutor-requests',
  '/my-tutor-requests': 'my-tutor-requests',
  '/my-bookings': 'my-bookings',
  '/find-tutor': 'find-tutors',
  '/find-tutors': 'find-tutors',
  '/compare-tutors': 'compare-tutors',
  '/school': 'school-portal',
  '/school-portal': 'school-portal',
  '/parent': 'parent-dashboard',
  '/parent/learning': 'parent-learning',
  '/parent/ai': 'parent-ai'
};

const ADMIN_TAB_BY_PATH: Record<string, AdminTab> = {
  users: 'users',
  students: 'students',
  teachers: 'teachers',
  parents: 'parents',
  classes: 'classes',
  sections: 'sections',
  subjects: 'subjects',
  tutors: 'tutors',
  analytics: 'analytics',
  notifications: 'notifications',
  settings: 'settings'
};

export interface ResolvedRoute {
  /** A known view, or the synthesised fallback for an unmatched path. */
  view: string;
  adminTab: AdminTab;
  tutorId?: string;
  sessionId?: string;
}

export interface StaticRouteEntry {
  path: string;
  view: AppView;
}

/**
 * Declarative route table for <Routes>: canonical view paths plus the
 * legacy aliases, de-duplicated by path. Parameterised routes
 * (/tutor/:id, /classroom/:id, /admin/:tab) are declared separately.
 */
export const STATIC_ROUTE_ENTRIES: StaticRouteEntry[] = (() => {
  const byPath = new Map<string, AppView>();
  for (const [view, path] of Object.entries(viewToPath)) byPath.set(path, view as AppView);
  for (const [path, view] of Object.entries(EXACT_PATH_ROUTES)) byPath.set(path, view);
  return [...byPath].map(([path, view]) => ({ path, view }));
})();

export const routeToView = (pathname: string): ResolvedRoute => {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const exact = EXACT_PATH_ROUTES[normalized];
  if (exact) {
    return { view: exact, adminTab: 'overview' };
  }

  const tutorMatch = pathname.match(/^\/tutor\/(\d+)\/?$/);
  if (tutorMatch) return { view: 'tutor-detail', tutorId: tutorMatch[1], adminTab: 'overview' };

  const classroomMatch = pathname.match(/^\/classroom\/(\d+)\/?$/);
  if (classroomMatch) return { view: 'online-classroom', sessionId: classroomMatch[1], adminTab: 'overview' };

  const adminMatch = pathname.match(/^\/admin\/([^/]+)\/?$/);
  if (adminMatch) {
    return { view: 'admin-dashboard', adminTab: ADMIN_TAB_BY_PATH[adminMatch[1]] || 'overview' };
  }

  return { view: pathname.replace(/^\//, '').replace(/\//g, '-') || 'home', adminTab: 'overview' };
};
