import React from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Compass, Home } from 'lucide-react';

/**
 * Shown for any URL that does not match a declared route.
 * Before React Router handled matching these paths rendered an empty page.
 */
const NotFoundPage = ({ attemptedPath }) => {
  return (
    <div className="max-w-lg mx-auto my-12 px-4 text-center animate-fade-up">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center" aria-hidden="true">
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
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-500/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Go to home</span>
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Sign in</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
