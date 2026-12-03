import React from 'react';
import { ArrowLeft, Compass, Home } from 'lucide-react';

/**
 * Shown for any URL that does not match a declared route.
 * Before React Router handled matching these paths rendered an empty page.
 */
const NotFoundPage = ({ onNavigate, attemptedPath }) => {
  return (
    <div className="max-w-lg mx-auto my-12 px-4 text-center animate-fade-up">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center">
          <Compass className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-indigo-600">404</p>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Page not found</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            We could not find a page at
            {attemptedPath ? (
              <span className="font-semibold text-slate-800"> {attemptedPath}</span>
            ) : (
              ' that address'
            )}
            . It may have moved, or the link may be out of date.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-500/20 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Go to home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Sign in</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
