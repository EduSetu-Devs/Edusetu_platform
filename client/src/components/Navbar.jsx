import React from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { viewToPath } from '../router/routes';
import { GUEST_NAV_ITEMS, getRoleNavItems } from '../config/navigation';
import {
  GraduationCap,
  LogIn,
  UserPlus,
  LogOut,
  Sparkles
} from 'lucide-react';

const roleBadges = {
  student: 'bg-blue-100 text-blue-800 border-blue-200',
  teacher: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  parent: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  school: 'bg-teal-100 text-teal-800 border-teal-200',
  admin: 'bg-amber-100 text-amber-800 border-amber-200'
};

const ROLE_HOME_PATH = {
  student: '/student',
  teacher: '/teacher',
  parent: '/parent',
  school: '/school',
  admin: '/admin'
};

/**
 * A navigation item rendered as a real anchor.
 *
 * Using <Link> gives middle-click, open-in-new-tab, copy-link, and screen-reader
 * "link" semantics that a <button onClick> cannot. aria-current tells assistive
 * technology which page is active.
 */
const NavItem = ({ item, currentView, compact = false }) => {
  const isActive = currentView === item.view || (item.view === 'home' && currentView === 'home');
  const Icon = item.icon;

  return (
    <Link
      to={viewToPath[item.view] || '/'}
      aria-current={isActive ? 'page' : undefined}
      className={`px-3 py-1.5 rounded-lg transition-colors inline-flex items-center space-x-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
        isActive
          ? 'bg-indigo-50 text-indigo-700 font-bold'
          : 'text-slate-600 hover:text-indigo-600'
      }`}
    >
      {Icon && <Icon className={`w-3.5 h-3.5 ${compact ? 'text-indigo-500' : ''}`} aria-hidden="true" />}
      <span>{item.label}</span>
    </Link>
  );
};

const Navbar = ({ backendConnected, isChecking, currentView }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = isAuthenticated ? getRoleNavItems(user?.role) : GUEST_NAV_ITEMS;
  const homePath = ROLE_HOME_PATH[user?.role] || '/profile';

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">

        {/* Logo & Brand */}
        <Link
          to="/"
          className="flex items-center space-x-3 text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <GraduationCap className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              EduSetu
            </span>
            <p className="text-[11px] text-slate-500 hidden sm:block">Education Communication Platform</p>
          </div>
        </Link>

        {/* Center Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center space-x-1 text-xs font-semibold min-w-0">
          {navItems.map((item) => (
            <NavItem key={item.view} item={item} currentView={currentView} />
          ))}

          {isAuthenticated && (
            <Link
              to="/profile"
              aria-current={currentView === 'profile' ? 'page' : undefined}
              className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                currentView === 'profile'
                  ? 'bg-indigo-50 text-indigo-700 font-bold'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              My Account
            </Link>
          )}
        </nav>

        {/* Right Section: Notification Bell, Auth Controls & Profile */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
          {isAuthenticated && <NotificationBell />}

          {isAuthenticated && user ? (
            <div className="flex items-center space-x-2">
              <Link
                to={homePath}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors text-xs font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                aria-label={`${user.name}, open your dashboard`}
              >
                <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold" aria-hidden="true">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate hidden sm:inline">{user.name.split(' ')[0]}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold uppercase border ${roleBadges[user.role] || 'bg-slate-100'}`}>
                  {user.role}
                </span>
              </Link>

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                title="Sign Out of EduSetu"
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors text-xs font-bold shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                  currentView === 'login'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-indigo-600 bg-slate-100 hover:bg-slate-200'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign In</span>
              </Link>

              <Link
                to="/register"
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-700 hover:to-purple-800 text-white font-extrabold text-xs shadow-md shadow-indigo-500/30 hover:shadow-indigo-500/50 ring-2 ring-indigo-400/40 transition-all hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span className="hidden sm:inline">Choose Role / Register</span>
                <span className="sm:hidden">Register</span>
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;
