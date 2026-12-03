import React from 'react';

/**
 * Compact metric card reused across role dashboards (Stages 5-8).
 */
const StatCard = ({ label, value, icon: Icon, tone = 'indigo', sub, children }) => {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    teal: 'bg-teal-50 text-teal-600 border-teal-100'
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
        {Icon && <span className={`w-9 h-9 rounded-xl border flex items-center justify-center ${tones[tone] || tones.indigo}`} aria-hidden="true"><Icon className="w-4 h-4" /></span>}
      </div>
      <p className="mt-2 text-2xl font-black text-slate-950 tracking-tight">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      {children}
    </div>
  );
};

export default StatCard;
