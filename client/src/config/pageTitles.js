import { viewToPath } from '../router/routes';

/**
 * Human-readable page titles for the document <title> and the route announcer.
 * Keys mirror AppView, so a new route fails loudly in review if it has no title.
 */
export const PAGE_TITLES = {
  home: 'Overview',
  login: 'Sign in',
  'login-admin': 'Administrator sign in',
  register: 'Create an account',
  profile: 'My account',
  terms: 'Terms of Service',
  privacy: 'Privacy Policy',
  'student-dashboard': 'Student dashboard',
  'student-attendance': 'Attendance',
  'student-homework': 'Homework',
  'student-marks': 'Marks',
  'student-classes': 'My Classes',
  'student-ai': 'AI Learning',
  'teacher-dashboard': 'Teacher dashboard',
  'teacher-students': 'My Students',
  'teacher-classes': 'Classes',
  'teacher-ai': 'AI Insights',
  'teacher-attendance': 'Attendance',
  'teacher-homework': 'Homework',
  'teacher-marks': 'Gradebook',
  'teacher-messages': 'Messages',
  'teacher-tutor-profile': 'Tutor Profile',
  'teacher-tutor-requests': 'Tutor Requests',
  'my-tutor-requests': 'Tutor Bookings',
  'my-bookings': 'My Bookings',
  'admin-dashboard': 'Admin Console',
  'admin-marketplace': 'Marketplace',
  'find-tutors': 'Find Tutors',
  'compare-tutors': 'Compare Tutors',
  'school-portal': 'Institution Portal',
  'parent-dashboard': 'Parent Portal',
  'parent-messages': 'Messages',
  'parent-learning': 'Learning History',
  'parent-ai': 'AI Insights'
};

export const getPageTitle = (view) => PAGE_TITLES[view] || 'EduSetu';

/** Safe check used by tests and links so a view always resolves to a path. */
export const hasRoute = (view) => Object.prototype.hasOwnProperty.call(viewToPath, view);
