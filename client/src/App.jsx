import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AppShell from './components/AppShell';
import Footer from './components/Footer';
import SkipLink from './components/SkipLink';
import RouteAnnouncer from './components/RouteAnnouncer';
import ViewRenderer from './router/ViewRenderer';
import { useAppRouter } from './hooks/useAppRouter';
import { useBackendHealth } from './hooks/useBackendHealth';
import { useRouteA11y } from './hooks/useRouteA11y';

function AppContent() {
  const { isAuthenticated, user, isLoading: isAuthLoading } = useAuth();
  const {
    currentView,
    navigate,
    navigateToTutor,
    navigateToClassroom,
    navigateAdmin,
    navigateToRoleHome
  } = useAppRouter();
  const { backendHealth, isChecking } = useBackendHealth();
  const [compareList, setCompareList] = useState([]);
  useRouteA11y();

  const handleLoginSuccess = (loggedInUser) => {
    navigateToRoleHome(loggedInUser?.role || user?.role);
  };

  useEffect(() => {
    if (isAuthenticated && user && (currentView === 'login' || currentView === 'login-admin' || currentView === 'register')) {
      navigateToRoleHome(user.role);
    }
  }, [isAuthenticated, user, currentView, navigateToRoleHome]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3 animate-fade-in">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-coral animate-pulse shadow-lg shadow-coral/30" />
          <p className="text-sm font-semibold text-slate-600">Loading EduSetu Platform...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 selection:bg-coral selection:text-white relative">
      <SkipLink />
      <RouteAnnouncer />

      <Navbar
        backendConnected={backendHealth?.connected}
        isChecking={isChecking}
        currentView={currentView}
        onNavigate={navigate}
      />

      <AppShell
        currentView={currentView}
        isAuthenticated={isAuthenticated}
        role={user?.role}
      >
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16 w-full relative z-10 focus:outline-none pb-24 md:pb-8"
        >
          <ViewRenderer
            user={user}
            isAuthenticated={isAuthenticated}
            compareList={compareList}
            setCompareList={setCompareList}
            navigate={navigate}
            navigateToTutor={navigateToTutor}
            navigateToClassroom={navigateToClassroom}
            navigateAdmin={navigateAdmin}
            onLoginSuccess={handleLoginSuccess}
          />
        </main>
      </AppShell>

      <Footer onNavigate={navigate} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
