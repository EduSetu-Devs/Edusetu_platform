import React, { useState } from 'react';
import { Radio, CheckCircle2, Sparkles, Users, BookOpen, Clock } from 'lucide-react';

const TABS = [
  { id: 'classroom', label: 'Live Class', icon: Radio },
  { id: 'attendance', label: 'Attendance', icon: CheckCircle2 },
  { id: 'ai', label: 'AI Plan', icon: Sparkles }
];

export default function HeroProductPreview() {
  const [activeTab, setActiveTab] = useState('classroom');

  return (
    <div className="w-full rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-900/5 overflow-hidden">
      {/* Top Window Bar */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between gap-3">
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
        </div>

        <div className="flex items-center bg-slate-200/70 p-1 rounded-xl gap-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-[background-color,color,box-shadow] duration-150 ease-out cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5h-3.5${active?'text-[#FF5A36]':'text-slate-400'}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Content Area */}
      <div className="p-5 sm:p-6 space-y-5 min-h-[290px] flex flex-col justify-between">
        {activeTab === 'classroom' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-coral-soft text-vermilion-700 text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-coral animate-pulse" />
                <span>LIVE SESSION · GRADE 10</span>
              </span>
              <span className="text-xs font-medium text-slate-500 flex items-center space-x-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>42:18</span>
              </span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-950 tracking-tight">
                Quadratic Equations &amp; Real Roots
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Mathematics · Section A · Interactive Whiteboard &amp; Q&amp;A
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center space-x-2 text-xs font-medium text-slate-500">
                  <Users className="w-3.5 h-3.5 text-register" />
                  <span>Active Students</span>
                </div>
                <p className="text-2xl font-black text-slate-950 mt-1 tabular-nums">38 / 40</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center space-x-2 text-xs font-medium text-slate-500">
                  <BookOpen className="w-3.5 h-3.5 text-coral" />
                  <span>Shared Notes</span>
                </div>
                <p className="text-2xl font-black text-slate-950 mt-1 tabular-nums">4 Files</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Daily Register Summary
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full tabular-nums">
                94.5% Present
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { name: 'Aarav Sharma', status: 'Present', tone: 'bg-emerald-50 text-emerald-800' },
                { name: 'Priya Verma', status: 'Present', tone: 'bg-emerald-50 text-emerald-800' },
                { name: 'Rohan Patel', status: 'Late (5m)', tone: 'bg-amber-50 text-amber-800' }
              ].map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70"
                >
                  <span className="text-sm font-semibold text-slate-900">{row.name}</span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${row.tone}`}>
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center space-x-1.5 text-xs font-bold text-register bg-register-soft px-2.5 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Study Assistant</span>
              </span>
              <span className="text-xs font-medium text-slate-500">Personalized               </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Today&apos;s Focus
              </p>
              <p className="text-sm font-semibold text-slate-900">
                1. Review Discriminant Formula (15 mins)
              </p>
              <p className="text-sm font-semibold text-slate-900">
                2. Practice 5 Word Problems · Chapter 4
              </p>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Real-time sync across all 4 portals</span>
          <span className="font-semibold text-slate-800">EduSetu Workspace</span>
        </div>
      </div>
    </div>
  );
}
