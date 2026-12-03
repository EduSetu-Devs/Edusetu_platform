import React from 'react';
import { BookOpen, Users, ShieldCheck, HeartHandshake, ArrowRight } from 'lucide-react';

const roles = [
  {
    id: 'students',
    title: 'Students',
    icon: BookOpen,
    color: 'text-white',
    bgLight: 'bg-blue-50',
    borderColor: 'border-blue-200/80',
    textColor: 'text-blue-900',
    shadowColor: 'shadow-blue-500/10',
    description: 'Empowers students to stay organized and achieve academic success with AI tutoring & tracking.',
    features: [
      'Access class announcements & circulars',
      'View daily homework & assignment deadlines',
      'Track subject-wise attendance & test grades',
      'Receive direct notifications from subject teachers'
    ]
  },
  {
    id: 'teachers',
    title: 'Teachers',
    icon: Users,
    color: 'text-white',
    bgLight: 'bg-indigo-50',
    borderColor: 'border-indigo-200/80',
    textColor: 'text-indigo-900',
    shadowColor: 'shadow-indigo-500/10',
    description: 'Enables teachers to manage classes, attendance, homework, and communicate effortlessly.',
    features: [
      'Post classroom notices and study materials',
      'Record student attendance in real-time',
      'Create and evaluate assignments',
      'Send direct messages/updates to parents'
    ]
  },
  {
    id: 'parents',
    title: 'Parents',
    icon: HeartHandshake,
    color: 'text-white',
    bgLight: 'bg-emerald-50',
    borderColor: 'border-emerald-200/80',
    textColor: 'text-emerald-900',
    shadowColor: 'shadow-emerald-500/10',
    description: 'Keeps parents actively involved and informed about their child progress and attendance.',
    features: [
      'Real-time attendance & absence alerts',
      'Monitor academic progress and report cards',
      'Direct one-on-one communication with teachers',
      'View school fee dues, exam dates & event calendars'
    ]
  },
  {
    id: 'admin',
    title: 'Administrator',
    icon: ShieldCheck,
    color: 'text-white',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-200/80',
    textColor: 'text-amber-900',
    shadowColor: 'shadow-amber-500/10',
    description: 'Oversees school-wide operations, institutional security, roster assignments, and analytics.',
    features: [
      'Manage student, teacher & parent accounts',
      'Configure classes, sections, and subjects',
      'Broadcast school-wide official notices',
      'Monitor platform security, logs, and system health'
    ]
  }
];

const RoleCard = () => {
  return (
    <div id="roles" className="py-16 relative">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-[-0.02em] text-balance">
          Designed for the Entire School Community
        </h2>
        <p className="text-slate-600 mt-4 text-base sm:text-lg leading-relaxed text-pretty">
          EduSetu connects students, teachers, parents, and school administration in one unified platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <div
              key={role.id}
              className={`rounded-3xl border ${role.borderColor} bg-white p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200 ease-out flex flex-col justify-between group hover:border-slate-300`}
            >
              <div>
                <div className={`w-12h-12rounded-2xlbg-coral${role.color}flexitems-centerjustify-centertext-whiteshadow-smmb-6`}>
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="text-xl font-bold text-slate-950 tracking-tight">{role.title}</h3>
                <p className="text-sm text-slate-600 mt-2 mb-6 leading-relaxed">{role.description}</p>

                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <p className="text-xs font-semibold text-slate-500">Core Capabilities</p>
                  <ul className="space-y-2.5 text-xs text-slate-600">
                    {role.features.map((feat, i) => (
                      <li key={i} className="flex items-start">
                        <span className={`mr-2.5 font-bold ${role.textColor} text-sm`}>•</span>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${role.bgLight} ${role.textColor}`}>
                  Access Portal
                </span>
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-colors duration-200">
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RoleCard;



