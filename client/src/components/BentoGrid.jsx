import React from 'react';
import {
  CalendarCheck,
  Video,
  ClipboardList,
  Sparkles,
  MessageSquare,
  Store
} from 'lucide-react';

/**
 * Stage 4 — six-part Bento Grid showcasing real EduSetu capabilities.
 * High-impact card for live classrooms spans two columns on desktop.
 */
const FEATURES = [
  { icon: CalendarCheck, title: 'Attendance & registers', body: 'Daily classroom attendance, subject registers, and absence reports in real time.', accent: 'from-emerald-500 to-teal-600', span: 'lg:col-span-1' },
  { icon: Video, title: 'Live classrooms', body: 'Join online sessions, screen-share, and run secure 1-on-1 tutoring rooms.', accent: 'from-rose-500 to-indigo-600', span: 'lg:col-span-2', large: true },
  { icon: ClipboardList, title: 'Homework & grading', body: 'Publish assignments, set deadlines, review submissions, and return feedback.', accent: 'from-indigo-500 to-purple-600', span: 'lg:col-span-1' },
  { icon: Sparkles, title: 'AI study assistant', body: 'AI doubt-solving, study plans, and advisory insights — clearly marked, never auto-published.', accent: 'from-violet-500 to-fuchsia-600', span: 'lg:col-span-1' },
  { icon: MessageSquare, title: 'Teacher–parent chat', body: 'Direct, secure two-way messaging with notifications and read receipts.', accent: 'from-sky-500 to-blue-600', span: 'lg:col-span-1' },
  { icon: Store, title: 'Verified tutoring marketplace', body: 'Find verified tutors, compare, book, and launch classrooms in minutes.', accent: 'from-amber-500 to-orange-600', span: 'lg:col-span-1' }
];

const BentoGrid = () => (
  <section aria-labelledby="features-heading" className="max-w-7xl mx-auto">
    <div className="text-center max-w-2xl mx-auto mb-10">
      <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">Everything in one workspace</p>
      <h2 id="features-heading" className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">Built for attendance, learning, and communication</h2>
      <p className="text-slate-600 mt-3 text-base leading-relaxed">Real capabilities shared across students, teachers, parents, and administrators.</p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-[minmax(150px,auto)]">
      {FEATURES.map(({ icon: Icon, title, body, accent, span, large }) => (
        <article
          key={title}
          className={`relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow ${span} flex flex-col ${large ? 'justify-between' : ''}`}
        >
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${accent} text-white flex items-center justify-center shadow-sm mb-4`} aria-hidden="true">
            <Icon className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-950 tracking-tight">{title}</h3>
          <p className="text-sm text-slate-600 leading-relaxed mt-1.5">{body}</p>
          {large && (
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-500" aria-hidden="true">
              <span className="font-semibold text-slate-700">Live session</span> · attendance sync · secure room · shared notes
            </div>
          )}
        </article>
      ))}
    </div>
  </section>
);

export default BentoGrid;
