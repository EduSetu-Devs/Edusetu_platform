import { lazy } from 'react';

/**
 * Route-level code splitting.
 *
 * Landing and auth screens stay in the entry bundle because they are the
 * first paint for signed-out visitors. Everything behind a role or a
 * feature boundary loads on demand, so a visitor does not download the
 * admin console, AI workspace and classroom code to view the home page.
 */
export const ProfilePage = lazy(() => import('../pages/ProfilePage'));

export const StudentDashboard = lazy(() => import('../pages/StudentDashboard'));
export const StudentAttendance = lazy(() => import('../pages/StudentAttendance'));
export const StudentHomework = lazy(() => import('../pages/StudentHomework'));
export const StudentMarks = lazy(() => import('../pages/StudentMarks'));
export const StudentClasses = lazy(() => import('../pages/StudentClasses'));
export const StudentAI = lazy(() => import('../pages/StudentAI'));

export const TeacherDashboard = lazy(() => import('../pages/TeacherDashboard'));
export const TeacherStudents = lazy(() => import('../pages/TeacherStudents'));
export const TeacherAttendance = lazy(() => import('../pages/TeacherAttendance'));
export const TeacherHomework = lazy(() => import('../pages/TeacherHomework'));
export const TeacherMarks = lazy(() => import('../pages/TeacherMarks'));
export const TeacherMessages = lazy(() => import('../pages/TeacherMessages'));
export const TeacherClasses = lazy(() => import('../pages/TeacherClasses'));
export const TeacherAIInsights = lazy(() => import('../pages/TeacherAIInsights'));
export const TeacherTutorProfile = lazy(() => import('../pages/TeacherTutorProfile'));

export const ParentDashboard = lazy(() => import('../pages/ParentDashboard'));
export const ParentMessages = lazy(() => import('../pages/ParentMessages'));
export const ParentLearningHistory = lazy(() => import('../pages/ParentLearningHistory'));
export const ParentAIInsights = lazy(() => import('../pages/ParentAIInsights'));

export const OnlineClassroom = lazy(() => import('../pages/OnlineClassroom'));

export const AdminDashboard = lazy(() => import('../pages/AdminDashboard'));
export const AdminMarketplacePage = lazy(() => import('../pages/AdminMarketplacePage'));

export const FindTutorsPage = lazy(() => import('../pages/FindTutorsPage'));
export const TutorProfileDetailPage = lazy(() => import('../pages/TutorProfileDetailPage'));
export const TutorComparePage = lazy(() => import('../pages/TutorComparePage'));
export const TutorRequestsPage = lazy(() => import('../pages/TutorRequestsPage'));
export const MyBookingsPage = lazy(() => import('../pages/MyBookingsPage'));
export const SchoolPortal = lazy(() => import('../pages/SchoolPortal'));
