import React from 'react';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';

/**
 * Application shell (Stage 2).
 *
 * Persistent layout around page content:
 *   - collapsible role-aware <Sidebar> on large screens,
 *   - slim header is rendered separately (<Navbar>),
 *   - mobile bottom navigation on small screens,
 *   - children are rendered unchanged (zero routing disruption); the content
 *     region is the caller's <main id="main-content"> for skip-link/focus.
 */
const AppShell = ({ children, currentView, isAuthenticated, role }) => (
  <div className="flex flex-1 w-full">
    <Sidebar role={role} currentView={currentView} isAuthenticated={isAuthenticated} />
    <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    <MobileNav role={role} currentView={currentView} isAuthenticated={isAuthenticated} />
  </div>
);

export default AppShell;
