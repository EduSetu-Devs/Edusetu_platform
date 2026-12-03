import {
  ShieldCheck,
  ArrowRight,
  GraduationCap,
  Award,
  CalendarCheck,
  MessageSquare,
  FileSpreadsheet,
  HeartHandshake
} from 'lucide-react';

/**
 * Open/Closed configuration for role-based Hero quick action buttons.
 * Adding a new role only requires adding a new entry here.
 */
export const ROLE_QUICK_ACTIONS = {
  admin: [
    {
      view: 'admin-dashboard',
      label: 'Open Admin Console',
      icon: ShieldCheck,
      className: 'bg-indigo-900 hover:bg-slate-950 text-white shadow-indigo-950/25'
    },
    {
      view: 'profile',
      label: 'Account Profile',
      iconRight: ArrowRight,
      className: 'bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 shadow-md'
    }
  ],
  student: [
    {
      view: 'student-dashboard',
      label: 'Student Dashboard',
      icon: GraduationCap,
      className: 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25'
    },
    {
      view: 'student-marks',
      label: 'Marks & Grades',
      icon: Award,
      className: 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-500/25'
    },
    {
      view: 'student-attendance',
      label: 'Attendance',
      icon: CalendarCheck,
      className: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/25'
    }
  ],
  teacher: [
    {
      view: 'teacher-dashboard',
      label: 'Faculty Dashboard',
      icon: GraduationCap,
      className: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/25'
    },
    {
      view: 'teacher-messages',
      label: 'Parent Messages',
      icon: MessageSquare,
      className: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/25'
    },
    {
      view: 'teacher-marks',
      label: 'Gradebook',
      icon: FileSpreadsheet,
      className: 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-500/25'
    }
  ],
  parent: [
    {
      view: 'parent-dashboard',
      label: 'Parent Portal',
      icon: HeartHandshake,
      className: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/25'
    },
    {
      view: 'parent-messages',
      label: 'Faculty Messages',
      icon: MessageSquare,
      className: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/25'
    }
  ]
};
