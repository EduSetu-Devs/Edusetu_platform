import React from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import {
  GraduationCap,
  LogIn,
  UserPlus,
  LogOut,
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  Award,
  Users,
  MessageSquare,
  Building,
  Inbox,
  Sparkles
} from 'lucide-react';


const roleBadges = {
  student: 'bg-blue-100 text-charcoal border-blue-200',
  teacher: 'bg-charcoal text-white border-indigo-200',
  parent: 'bg-emerald-100 text-charcoal border-emerald-200',
  school: 'bg-teal-100 text-charcoal border-teal-200',
  admin: 'bg-amber-100 text-charcoal border-amber-200'
};


const Navbar = ({ backendConnected: _backendConnected, isChecking: _isChecking, currentView, onNavigate }) => {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <button 
          onClick={() => onNavigate('home')}
          className="flex items-center space-x-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-charcoal flex items-center justify-center text-coral shadow-md shadow-slate-900/20">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-charcoal tracking-tight">
                EduSetu
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">Education Communication Platform</p>
          </div>
        </button>

        {/* Center Navigation */}
        <div className="hidden md:flex items-center space-x-1 text-xs font-semibold">
          <button
            onClick={() => onNavigate('home')}
            className={`px-3py-1.5rounded-lgtransition-colors${currentView==='home'?'bg-slate-900text-white':'text-slate-600hover:text-[#0F172A]'}`}
          >
            Overview
          </button>

          {/* Quick Access: Choose Account Type / Register (Only when logged out) */}
          {!isAuthenticated && (
            <button
              onClick={() => onNavigate('register')}
              className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='register'?'bg-charcoal text-charcoal font-bold border border-indigo-200':'text-slate-600hover:text-[#0F172A]'}`}
            >
              <UserPlus className="w-3.5 h-3.5 text-charcoal" />
              <span>Role Portals</span>
            </button>
          )}

          {/* Student Links */}
          {isAuthenticated && user?.role === 'student' && (
            <>
              <button
                onClick={() => onNavigate('student-dashboard')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='student-dashboard'?'bg-blue-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => onNavigate('student-attendance')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='student-attendance'?'bg-emerald-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <CalendarCheck className="w-3.5 h-3.5 text-charcoal" />
                <span>Attendance</span>
              </button>

              <button
                onClick={() => onNavigate('student-homework')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='student-homework'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <ClipboardList className="w-3.5 h-3.5 text-charcoal" />
                <span>Homework</span>
              </button>

              <button
                onClick={() => onNavigate('student-marks')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='student-marks'?'bg-coral text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <Award className="w-3.5 h-3.5 text-charcoal" />
                <span>Marks</span>
              </button>

              <button onClick={() => onNavigate('student-classes')} className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='student-classes'?'bg-amber-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}>
                <CalendarCheck className="w-3.5 h-3.5 text-charcoal" /><span>My Classes</span>
              </button>
              <button onClick={() => onNavigate('student-ai')} className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='student-ai'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}><Sparkles className="w-3.5 h-3.5 text-charcoal" /><span>AI Learning</span></button>
              <button onClick={() => onNavigate('my-tutor-requests')} className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='my-tutor-requests'?'bg-teal-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}><Inbox className="w-3.5 h-3.5 text-charcoal" /><span>Tutor Bookings</span></button>
              <button onClick={() => onNavigate('my-bookings')} className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='my-bookings'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}><CalendarCheck className="w-3.5 h-3.5 text-charcoal" /><span>My Classes</span></button>
            </>
          )}

          {/* Teacher Links */}
          {isAuthenticated && user?.role === 'teacher' && (
            <>
              <button
                onClick={() => onNavigate('teacher-dashboard')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='teacher-dashboard'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => onNavigate('teacher-students')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='teacher-students'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <Users className="w-3.5 h-3.5 text-charcoal" />
                <span>My Students</span>
              </button>

              <button
                onClick={() => onNavigate('teacher-attendance')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='teacher-attendance'?'bg-emerald-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <CalendarCheck className="w-3.5 h-3.5 text-charcoal" />
                <span>Attendance</span>
              </button>

              <button
                onClick={() => onNavigate('teacher-homework')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='teacher-homework'?'bg-blue-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <ClipboardList className="w-3.5 h-3.5 text-charcoal" />
                <span>Homework</span>
              </button>

              <button
                onClick={() => onNavigate('teacher-classes')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='teacher-classes'?'bg-amber-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <CalendarCheck className="w-3.5 h-3.5 text-charcoal" /><span>Classes</span>
              </button>

              <button
                onClick={() => onNavigate('teacher-tutor-profile')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='teacher-tutor-profile'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-charcoal" /><span>Tutor Profile</span>
              </button>

              <button
                onClick={() => onNavigate('teacher-tutor-requests')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='teacher-tutor-requests'?'bg-teal-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <Inbox className="w-3.5 h-3.5 text-charcoal" /><span>Requests</span>
              </button>
              <button onClick={() => onNavigate('my-bookings')} className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='my-bookings'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}><CalendarCheck className="w-3.5 h-3.5 text-charcoal" /><span>Bookings</span></button>
            </>
          )}

          {/* Parent Links */}
          {isAuthenticated && user?.role === 'parent' && (
            <>
              <button
                onClick={() => onNavigate('parent-dashboard')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='parent-dashboard'?'bg-emerald-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-charcoal" />
                <span>Parent Portal</span>
              </button>

              <button
                onClick={() => onNavigate('parent-messages')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='parent-messages'?'bg-emerald-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
              >
                <MessageSquare className="w-3.5 h-3.5 text-charcoal" />
                <span>Messages</span>
              </button>

              <button onClick={() => onNavigate('my-tutor-requests')} className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='my-tutor-requests'?'bg-teal-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}>
                <Inbox className="w-3.5 h-3.5 text-charcoal" /><span>Tutor Bookings</span>
              </button>
              <button onClick={() => onNavigate('my-bookings')} className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='my-bookings'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}><CalendarCheck className="w-3.5 h-3.5 text-charcoal" /><span>My Classes</span></button>
            </>
          )}

          {isAuthenticated && user?.role === 'school' && (
            <button
              onClick={() => onNavigate('school-portal')}
              className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='school-portal'?'bg-charcoal text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}
            >
              <Building className="w-3.5 h-3.5 text-slate-500" />
              <span>Institution Portal</span>
            </button>
          )}

          {/* Admin Links */}
          {isAuthenticated && user?.role === 'admin' && (
            <>
              <button
                onClick={() => onNavigate('admin-dashboard')}
                className={`px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5${currentView==='admin-dashboard'?'bg-charcoal text-white font-bold shadow-xs':'text-[#0F172A] hover:bg-charcoal font-bold'}`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-charcoal" />
                <span>Admin Console</span>
              </button>
              <button onClick={() => onNavigate('admin-marketplace')} className={`px-3py-1.5rounded-lgtransition-colors${currentView==='admin-marketplace'?'bg-amber-50 text-charcoal font-bold':'text-slate-600hover:text-[#0F172A]'}`}>Marketplace</button>
            </>
          )}


          {isAuthenticated && (
            <button
              onClick={() => onNavigate('profile')}
              className={`px-3py-1.5rounded-lgtransition-colors${currentView==='profile'?'bg-charcoal text-[#0F172A]':'text-slate-600hover:text-[#0F172A]'}`}
            >
              My Account
            </button>
          )}
        </div>

        {/* Right Section: Notification Bell, Auth Controls & Profile */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Global Notification Bell (Authenticated Users) */}
          {isAuthenticated && <NotificationBell />}

          {/* Auth Buttons */}
          {isAuthenticated && user ? (
            <div className="flex items-center space-x-2">
              {/* User Chip */}
              <button
                onClick={() => {
                  if (user.role === 'student') onNavigate('student-dashboard');
                  else if (user.role === 'teacher') onNavigate('teacher-dashboard');
                  else if (user.role === 'parent') onNavigate('parent-dashboard');
                  else if (user.role === 'school') onNavigate('school-portal');
                  else onNavigate('profile');
                }}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors text-xs font-semibold text-slate-800"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold uppercase border ${
                  roleBadges[user.role] || 'bg-slate-100'
                }`}>
                  {user.role}
                </span>
              </button>

              <button
                onClick={async () => {
                  await logout();
                  onNavigate('home');
                }}
                title="Sign Out of EduSetu"
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-charcoal bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors text-xs font-bold shadow-2xs"
              >
                <LogOut className="w-3.5 h-3.5 text-charcoal" />
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onNavigate('login')}
                className={`flexitems-centerspace-x-1.5px-3.5py-2rounded-xltext-xsfont-semiboldtransition-[background-color,color,box-shadow]duration-150ease-out${currentView==='login'?'bg-[#0F172A]text-whiteshadow-sm':'text-[#0F172A]hover:bg-slate-200bg-slate-100'}`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>

              <button
                onClick={() => onNavigate('register')}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-coral hover:bg-coral-hover text-white font-bold text-xs shadow-md shadow-coral/20 transition-[transform,background-color] duration-150 ease-out active:scale-[0.97]"
              >
                <span>Get Started</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </header>
  );
};

export default Navbar;



