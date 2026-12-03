import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Suspense fallback shown while a lazy route chunk is fetched.
 * Keeps the app shell (navbar/footer) mounted so navigation never blanks.
 */
const RouteFallback = () => (
  <div
    role="status"
    aria-live="polite"
    className="flex flex-col items-center justify-center min-h-[40vh] space-y-3 animate-fade-in"
  >
    <Loader2 className="w-7 h-7 text-indigo-600 animate-spin" />
    <p className="text-sm font-medium text-slate-500">Loading page...</p>
  </div>
);

export default RouteFallback;
