import React from 'react';
import { Route, Routes, useLocation } from 'react-router';
import ProtectedRoute from '../components/ProtectedRoute';
import { routeToView, STATIC_ROUTE_ENTRIES } from './routes';
import NotFoundPage from '../pages/NotFoundPage';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import TermsPage from '../pages/TermsPage';
import PrivacyPage from '../pages/PrivacyPage';
import ProfilePage from '../pages/ProfilePage';
import StudentDashboard from '../pages/StudentDashboard';
import StudentAttendance from '../pages/StudentAttendance';
import StudentHomework from '../pages/StudentHomework';
import StudentMarks from '../pages/StudentMarks';
import StudentClasses from '../pages/StudentClasses';
import StudentAI from '../pages/StudentAI';
import TeacherDashboard from '../pages/TeacherDashboard';
import TeacherStudents from '../pages/TeacherStudents';
import TeacherAttendance from '../pages/TeacherAttendance';
import TeacherHomework from '../pages/TeacherHomework';
import TeacherMarks from '../pages/TeacherMarks';
import TeacherMessages from '../pages/TeacherMessages';
import TeacherClasses from '../pages/TeacherClasses';
import TeacherAIInsights from '../pages/TeacherAIInsights';
import TeacherTutorProfile from '../pages/TeacherTutorProfile';
import ParentDashboard from '../pages/ParentDashboard';
import ParentMessages from '../pages/ParentMessages';
import ParentLearningHistory from '../pages/ParentLearningHistory';
import ParentAIInsights from '../pages/ParentAIInsights';
import OnlineClassroom from '../pages/OnlineClassroom';
import AdminDashboard from '../pages/AdminDashboard';
import AdminMarketplacePage from '../pages/AdminMarketplacePage';
import FindTutorsPage from '../pages/FindTutorsPage';
import TutorProfileDetailPage from '../pages/TutorProfileDetailPage';
import TutorComparePage from '../pages/TutorComparePage';
import TutorRequestsPage from '../pages/TutorRequestsPage';
import MyBookingsPage from '../pages/MyBookingsPage';
import SchoolPortal from '../pages/SchoolPortal';

const ROLE_DASHBOARD_FALLBACK = {
  admin: 'admin-dashboard',
  teacher: 'teacher-dashboard',
  parent: 'parent-dashboard',
  student: 'student-dashboard'
};

const AnimatedView = ({ children, requiresAuth = false, allowedRoles, onUnauthorized }) => (
  <div className="animate-fade-up">
    {requiresAuth ? (
      <ProtectedRoute allowedRoles={allowedRoles} onNavigateToLogin={onUnauthorized}>
        {children}
      </ProtectedRoute>
    ) : (
      children
    )}
  </div>
);

/**
 * Declarative View Registry Renderer (SRP & Open/Closed Principle).
 * Separates route-to-component mapping from App shell state.
 */
const ViewRenderer = ({
  user,
  isAuthenticated,
  compareList,
  setCompareList,
  navigate,
  navigateToTutor,
  navigateToClassroom,
  navigateAdmin,
  onLoginSuccess
}) => {
  const location = useLocation();
  const route = routeToView(location.pathname);
  const { adminTab } = route;
  const roleFallback = (defaultView = 'home') => ROLE_DASHBOARD_FALLBACK[user?.role] || defaultView;

  const views = {
    home: {
      plain: true,
      render: () => (
        <HomePage
          isAuthenticated={isAuthenticated}
          userRole={user?.role}
          onNavigate={navigate}
        />
      )
    },
    'tutor-detail': {
      render: () =>
        route.tutorId ? (
          <TutorProfileDetailPage
            tutorId={route.tutorId}
            onNavigate={navigate}
            onBack={() => navigate('find-tutors')}
          />
        ) : (
          <NotFoundPage onNavigate={navigate} attemptedPath={location.pathname} />
        )
    },
    login: {
      render: () => (
        <LoginPage
          initialAdminMode={false}
          onNavigateToRegister={() => navigate('register')}
          onLoginSuccess={onLoginSuccess}
        />
      )
    },
    'login-admin': {
      render: () => (
        <LoginPage
          initialAdminMode
          onNavigateToRegister={() => navigate('register')}
          onLoginSuccess={onLoginSuccess}
        />
      )
    },
    register: {
      render: () => (
        <RegisterPage
          onNavigateToLogin={(asAdmin = false) => navigate(asAdmin ? 'login-admin' : 'login')}
          onRegisterSuccess={onLoginSuccess}
        />
      )
    },
    terms: { render: () => <TermsPage onNavigateBack={() => navigate('home')} /> },
    privacy: { render: () => <PrivacyPage onNavigateBack={() => navigate('home')} /> },
    profile: {
      allowedRoles: null,
      render: () => <ProfilePage onLogout={() => navigate('home')} />
    },
    'student-dashboard': {
      allowedRoles: ['student'],
      render: () => (
        <StudentDashboard
          onLogout={() => navigate('home')}
          onNavigateToTutors={() => navigate('find-tutors')}
          onNavigateToAttendance={() => navigate('student-attendance')}
          onNavigateToHomework={() => navigate('student-homework')}
          onNavigateToMarks={() => navigate('student-marks')}
          onNavigateToClasses={() => navigate('student-classes')}
          onNavigateToAI={() => navigate('student-ai')}
          onNavigateToClassroom={navigateToClassroom}
        />
      )
    },
    'student-classes': {
      allowedRoles: ['student'],
      render: () => (
        <StudentClasses
          onNavigateBack={() => navigate('student-dashboard')}
          onNavigateToClassroom={navigateToClassroom}
        />
      )
    },
    'student-ai': {
      allowedRoles: ['student'],
      render: () => <StudentAI onNavigateBack={() => navigate('student-dashboard')} />
    },
    'student-attendance': {
      allowedRoles: ['student'],
      render: () => <StudentAttendance onNavigateBack={() => navigate('student-dashboard')} />
    },
    'student-homework': {
      allowedRoles: ['student'],
      render: () => <StudentHomework onNavigateBack={() => navigate('student-dashboard')} />
    },
    'student-marks': {
      allowedRoles: ['student'],
      render: () => <StudentMarks onNavigateBack={() => navigate('student-dashboard')} />
    },
    'teacher-dashboard': {
      allowedRoles: ['teacher'],
      render: () => (
        <TeacherDashboard
          onLogout={() => navigate('home')}
          onNavigateToStudents={() => navigate('teacher-students')}
          onNavigateToAttendance={() => navigate('teacher-attendance')}
          onNavigateToHomework={() => navigate('teacher-homework')}
          onNavigateToMarks={() => navigate('teacher-marks')}
          onNavigateToMessages={() => navigate('teacher-messages')}
          onNavigateToClasses={() => navigate('teacher-classes')}
          onNavigateToAI={() => navigate('teacher-ai')}
          onNavigateToTutorProfile={() => navigate('teacher-tutor-profile')}
          onNavigateToRequests={() => navigate('teacher-tutor-requests')}
          onNavigateToBookings={() => navigate('my-bookings')}
        />
      )
    },
    'teacher-classes': {
      allowedRoles: ['teacher'],
      render: () => (
        <TeacherClasses
          onNavigateBack={() => navigate('teacher-dashboard')}
          onNavigateToClassroom={navigateToClassroom}
        />
      )
    },
    'teacher-ai': {
      allowedRoles: ['teacher'],
      render: () => <TeacherAIInsights onNavigateBack={() => navigate('teacher-dashboard')} />
    },
    'teacher-students': {
      allowedRoles: ['teacher'],
      render: () => <TeacherStudents onNavigateBack={() => navigate('teacher-dashboard')} />
    },
    'teacher-attendance': {
      allowedRoles: ['teacher'],
      render: () => <TeacherAttendance onNavigateBack={() => navigate('teacher-dashboard')} />
    },
    'teacher-homework': {
      allowedRoles: ['teacher'],
      render: () => <TeacherHomework onNavigateBack={() => navigate('teacher-dashboard')} />
    },
    'teacher-marks': {
      allowedRoles: ['teacher'],
      render: () => <TeacherMarks onNavigateBack={() => navigate('teacher-dashboard')} />
    },
    'teacher-messages': {
      allowedRoles: ['teacher'],
      render: () => <TeacherMessages onNavigateBack={() => navigate('teacher-dashboard')} />
    },
    'teacher-tutor-profile': {
      allowedRoles: ['teacher'],
      render: () => (
        <TeacherTutorProfile
          onNavigate={navigate}
          onNavigateBack={() => navigate('teacher-dashboard')}
        />
      )
    },
    'online-classroom': {
      allowedRoles: ['teacher', 'student'],
      render: () =>
        route.sessionId ? (
          <OnlineClassroom
            sessionId={route.sessionId}
            onNavigateBack={() => navigate(user?.role === 'teacher' ? 'teacher-classes' : 'student-classes')}
          />
        ) : (
          <NotFoundPage onNavigate={navigate} attemptedPath={location.pathname} />
        )
    },
    'parent-dashboard': {
      allowedRoles: ['parent'],
      render: () => (
        <ParentDashboard
          onNavigateToAI={() => navigate('parent-ai')}
          onNavigateToTutors={() => navigate('find-tutors')}
          onNavigateToMessages={() => navigate('parent-messages')}
        />
      )
    },
    'parent-messages': {
      allowedRoles: ['parent'],
      render: () => <ParentMessages onNavigateBack={() => navigate('parent-dashboard')} />
    },
    'parent-learning': {
      allowedRoles: ['parent'],
      render: () => <ParentLearningHistory onNavigateBack={() => navigate('parent-dashboard')} />
    },
    'parent-ai': {
      allowedRoles: ['parent'],
      render: () => <ParentAIInsights onNavigateBack={() => navigate('parent-dashboard')} />
    },
    'admin-dashboard': {
      allowedRoles: ['admin'],
      loginView: 'login-admin',
      render: () => <AdminDashboard initialTab={adminTab} onNavigate={navigateAdmin} />
    },
    'admin-marketplace': {
      allowedRoles: ['admin'],
      loginView: 'login-admin',
      render: () => <AdminMarketplacePage onNavigateBack={() => navigate('admin-dashboard')} />
    },
    'find-tutors': {
      render: () => (
        <FindTutorsPage
          onNavigate={navigate}
          onNavigateBack={() => navigate(user?.role === 'admin' ? 'home' : roleFallback('home'))}
          onSelectTutor={navigateToTutor}
          onCompareTutors={() => navigate('compare-tutors')}
          compareList={compareList}
          setCompareList={setCompareList}
        />
      )
    },
    'compare-tutors': {
      render: () => (
        <TutorComparePage
          compareList={compareList}
          setCompareList={setCompareList}
          onNavigate={navigate}
          onSelectTutor={navigateToTutor}
        />
      )
    },
    'teacher-tutor-requests': {
      allowedRoles: ['teacher', 'student', 'parent'],
      render: () => (
        <TutorRequestsPage
          onNavigate={navigate}
          onNavigateBack={() => navigate(user?.role === 'teacher' ? 'teacher-dashboard' : user?.role === 'parent' ? 'parent-dashboard' : 'student-dashboard')}
          onEnterClassroom={navigateToClassroom}
        />
      )
    },
    'my-tutor-requests': {
      allowedRoles: ['teacher', 'student', 'parent'],
      render: () => (
        <TutorRequestsPage
          onNavigate={navigate}
          onNavigateBack={() => navigate(user?.role === 'teacher' ? 'teacher-dashboard' : user?.role === 'parent' ? 'parent-dashboard' : 'student-dashboard')}
          onEnterClassroom={navigateToClassroom}
        />
      )
    },
    'my-bookings': {
      allowedRoles: ['teacher', 'student', 'parent'],
      render: () => (
        <MyBookingsPage
          onNavigateToClassroom={navigateToClassroom}
          onNavigateBack={() => navigate(user?.role === 'teacher' ? 'teacher-classes' : user?.role === 'student' ? 'student-classes' : 'parent-dashboard')}
        />
      )
    },
    'school-portal': {
      allowedRoles: null,
      render: () => (
        <SchoolPortal
          onSelectTutor={navigateToTutor}
          onNavigateBack={() => navigate(roleFallback('home'))}
        />
      )
    }
  };

  const renderView = (view) => {
    const entry = views[view];
    if (!entry) return <NotFoundPage onNavigate={navigate} attemptedPath={location.pathname} />;
    if (entry.plain) return entry.render();

    const isProtected = entry.allowedRoles !== undefined;
    return (
      <AnimatedView
        requiresAuth={isProtected}
        allowedRoles={entry.allowedRoles || undefined}
        onUnauthorized={() => navigate(entry.loginView || 'login')}
      >
        {entry.render()}
      </AnimatedView>
    );
  };

  return (
    <Routes>
      {STATIC_ROUTE_ENTRIES.map(({ path, view }) => (
        <Route key={path} path={path} element={renderView(view)} />
      ))}
      <Route path="/tutor/:tutorId" element={renderView('tutor-detail')} />
      <Route path="/admin/:tab" element={renderView('admin-dashboard')} />
      <Route path="/classroom/:sessionId" element={renderView('online-classroom')} />
      <Route
        path="*"
        element={<NotFoundPage onNavigate={navigate} attemptedPath={location.pathname} />}
      />
    </Routes>
  );
};

export default ViewRenderer;
