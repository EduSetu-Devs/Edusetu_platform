import React from 'react';

/**
 * Keyboard-first escape hatch past the header navigation.
 * Visually hidden until it receives focus, then pinned to the top-left.
 */
const SkipLink = ({ targetId = 'main-content' }) => (
  <a
    href={`#${targetId}`}
    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-slate-950 focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-950"
  >
    Skip to main content
  </a>
);

export default SkipLink;
