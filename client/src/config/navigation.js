import {
  Award,
  BookOpen,
  Building,
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Store,
  Users
} from 'lucide-react';

/**
 * Single source of truth for role navigation.
 *
 * Every surface (top bar, sidebar, mobile bottom bar) reads from this map so a
 * route is declared once and stays consistent. Items are ordered by expected
 * frequency of use; `primary: true` marks the destinations that also belong in
 * the mobile bottom bar.
 */
export const ROLE_NAV_ITEMS = {
  student: [
    { view: 'student-dashboard', label: 'Dashboard', icon: LayoutDashboard, primary: true },
    { view: 'student-classes', label: 'My Classes', icon: BookOpen, primary: true },
    { view: 'student-homework', label: 'Homework', icon: ClipboardList, primary: true },
    { view: 'student-attendance', label: 'Attendance', icon: CalendarCheck },
    { view: 'student-marks', label: 'Marks', icon: Award },
    { view: 'student-ai', label: 'AI Learning', icon: Sparkles },
    { view: 'my-tutor-requests', label: 'Tutor Bookings', icon: Inbox },
    { view: 'my-bookings', label: 'My Bookings', icon: CalendarCheck }
  ],
  teacher: [
    { view: 'teacher-dashboard', label: 'Dashboard', icon: LayoutDashboard, primary: true },
    { view: 'teacher-students', label: 'My Students', icon: Users, primary: true },
    { view: 'teacher-attendance', label: 'Attendance', icon: CalendarCheck, primary: true },
    { view: 'teacher-homework', label: 'Homework', icon: ClipboardList },
    { view: 'teacher-marks', label: 'Gradebook', icon: Award },
    { view: 'teacher-messages', label: 'Messages', icon: MessageSquare },
    { view: 'teacher-classes', label: 'Classes', icon: BookOpen },
    { view: 'teacher-ai', label: 'AI Insights', icon: Sparkles },
    { view: 'teacher-tutor-profile', label: 'Tutor Profile', icon: GraduationCap },
    { view: 'teacher-tutor-requests', label: 'Requests', icon: Inbox },
    { view: 'my-bookings', label: 'Bookings', icon: CalendarCheck }
  ],
  parent: [
    { view: 'parent-dashboard', label: 'Parent Portal', icon: LayoutDashboard, primary: true },
    { view: 'parent-messages', label: 'Messages', icon: MessageSquare, primary: true },
    { view: 'parent-learning', label: 'Learning History', icon: BookOpen, primary: true },
    { view: 'parent-ai', label: 'AI Insights', icon: Sparkles },
    { view: 'my-tutor-requests', label: 'Tutor Bookings', icon: Inbox },
    { view: 'my-bookings', label: 'My Bookings', icon: CalendarCheck }
  ],
  school: [
    { view: 'school-portal', label: 'Institution Portal', icon: Building, primary: true },
    { view: 'find-tutors', label: 'Find Tutors', icon: GraduationCap },
    { view: 'my-bookings', label: 'Bookings', icon: CalendarCheck }
  ],
  admin: [
    { view: 'admin-dashboard', label: 'Admin Console', icon: ShieldCheck, primary: true },
    { view: 'admin-marketplace', label: 'Marketplace', icon: Store, primary: true },
    { view: 'find-tutors', label: 'Tutors', icon: GraduationCap }
  ]
};

/** Links shown to signed-out visitors in the primary navigation. */
export const GUEST_NAV_ITEMS = [
  { view: 'home', label: 'Overview', primary: true },
  { view: 'find-tutors', label: 'Find Tutors', primary: true },
  { view: 'register', label: 'Role Portals', primary: false }
];

export const getRoleNavItems = (role) => ROLE_NAV_ITEMS[role] || [];
