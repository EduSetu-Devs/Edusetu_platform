import React from 'react';
import { ArrowRight } from 'lucide-react';
import RoleCard from '../components/RoleCard';
import HeroProductPreview from '../components/HeroProductPreview';
import { ROLE_QUICK_ACTIONS } from '../config/roleActions';

const AuthenticatedHeroActions = ({ role, onNavigate }) => {
  const actions = ROLE_QUICK_ACTIONS[role];
  if (!actions) {
    return (
      <button
        onClick={() => onNavigate('profile')}
        className="px-7 py-3.5 bg-coral hover:bg-coral-hover text-white font-bold text-base rounded-2xl shadow-lg shadow-coral/25 transition-[transform,background-color] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2 flex items-center space-x-2.5"
      >
        <span>View Authenticated Profile</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {actions.map(({ view, label, icon: Icon, iconRight: IconRight, className }) => (
        <button
          key={view}
          onClick={() => onNavigate(view)}
          className={`px-7 py-3.5 font-bold text-base rounded-2xl shadow-lg transition-[transform,background-color,box-shadow] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 flex items-center space-x-2.5 ${className}`}
        >
          {Icon && <Icon className="w-5 h-5" />}
          <span>{label}</span>
          {IconRight && <IconRight className="w-5 h-5 text-slate-400" />}
        </button>
      ))}
    </div>
  );
};

const HomePage = ({ isAuthenticated, userRole, onNavigate }) => {
  return (
    <div className="space-y-20">
      {/* Hero Section with 3D Interactive Knowledge Core */}
      <section className="max-w-7xl mx-auto pt-6 sm:pt-10 animate-fade-up">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-[-0.03em] leading-[1.08] text-balance">
              Unified Learning &amp; School Operations
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0 text-pretty">
              EduSetu connects <strong className="text-slate-900">Administrators</strong>, <strong className="text-slate-900">Teachers</strong>, <strong className="text-slate-900">Students</strong>, and <strong className="text-slate-900">Parents</strong> in one workspace for attendance, live classrooms, AI study plans, and verified tutoring.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              {isAuthenticated ? (
                <AuthenticatedHeroActions role={userRole} onNavigate={onNavigate} />
              ) : (
                <>
                  <button
                    onClick={() => onNavigate('register')}
                    className="px-7 py-3.5 bg-coral hover:bg-coral-hover text-white font-bold text-base rounded-2xl shadow-lg shadow-coral/25 transition-[transform,background-color] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2 flex items-center space-x-2.5"
                  >
                    <span>Create Account</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => onNavigate('login')}
                    className="px-7 py-3.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-base rounded-2xl shadow-xs transition-[transform,background-color] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 flex items-center space-x-2.5"
                  >
                    <span>Sign In to Your Role</span>
                    <ArrowRight className="w-5 h-5 text-slate-400" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Interactive Live Product Preview */}
          <div className="lg:col-span-5 w-full">
            <HeroProductPreview />
          </div>
        </div>
      </section>

      {/* Roles Breakdown */}
      <section className="animate-fade-up">
        <RoleCard />
      </section>
    </div>
  );
};

export default HomePage;
