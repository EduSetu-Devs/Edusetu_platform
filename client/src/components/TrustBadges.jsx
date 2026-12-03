import React from 'react';
import { ShieldCheck, Lock, BadgeCheck, Accessibility, Globe } from 'lucide-react';

/** Stage 4 — trust badges for the landing page. */
const BADGES = [
  { icon: ShieldCheck, label: 'Role-based access' },
  { icon: Lock, label: 'Encrypted & secure' },
  { icon: BadgeCheck, label: 'Verified tutors' },
  { icon: Accessibility, label: 'WCAG-aware' },
  { icon: Globe, label: 'Built for schools' }
];

const TrustBadges = () => (
  <ul className="flex flex-wrap items-center justify-center gap-3 list-none p-0" aria-label="Trust and compliance">
    {BADGES.map(({ icon: Icon, label }) => (
      <li key={label} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs">
        <Icon className="w-4 h-4 text-indigo-600" aria-hidden="true" />
        {label}
      </li>
    ))}
  </ul>
);

export default TrustBadges;
