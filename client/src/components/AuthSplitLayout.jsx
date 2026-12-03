import React from 'react';
import { GraduationCap, ShieldCheck, Users, Sparkles, CheckCircle2 } from 'lucide-react';

/**
 * Reusable 50/50 authentication split-screen (Stage 3).
 *
 * Left: branded illustration panel + real platform highlights.
 * Right: clean form slot (children). Responsive: panel stacks on mobile.
 */
const HIGHLIGHTS = [
  { icon: Users, title: 'Verified Academic Community', body: 'Institutional rosters with strict role boundaries' },
  { icon: ShieldCheck, title: 'Secure OTP & Google Auth', body: 'One-time-code verification + Firebase Google sign-in' },
  { icon: CheckCircle2, title: 'Full Privacy & Compliance', body: 'Encrypted communications & parental oversight' }
];

const AuthSplitLayout = ({ children, title, subtitle }) => (
  <div className="min-h-[85vh] flex items-stretch justify-center py-6 px-4 sm:px-6">
    <div className="w-full max-w-6xl bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">

      {/* LEFT SHOWCASE PANEL */}
      <aside className="lg:col-span-5 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden" aria-label="About EduSetu">
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-indigo-200">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
            <span>EduSetu Unified SaaS</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center" aria-hidden="true">
              <GraduationCap className="w-5 h-5 text-white" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white">
              {title || 'Education Platform for Modern Institutions.'}
            </h1>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            {subtitle || 'Empowering students, educators, and guardians with real-time academic workflows and AI assistance.'}
          </p>
        </div>

        <ul className="relative z-10 space-y-3.5 my-8 list-none p-0">
          {HIGHLIGHTS.map(({ icon: Icon, title: hTitle, body }) => (
            <li key={hTitle} className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0" aria-hidden="true">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">{hTitle}</p>
                <p className="text-2xs text-slate-400">{body}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-2xs text-slate-400 font-medium">
          <span>© 2026 EduSetu Platform</span>
          <span className="text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            Systems Operational
          </span>
        </div>
      </aside>

      {/* RIGHT FORM PANEL */}
      <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-white">
        {children}
      </div>

    </div>
  </div>
);

export default AuthSplitLayout;
