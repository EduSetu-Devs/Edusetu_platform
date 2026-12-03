import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { GraduationCap, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { viewToPath } from '../router/routes';
import { getRoleNavItems } from '../config/navigation';

/**
 * Collapsible authenticated sidebar.
 *
 * Reuses the shared role nav model; collapsed state is persisted to
 * localStorage. Rendered as a landmark with aria-current on the active route.
 */
const STORAGE_KEY = 'edusetu_sidebar_collapsed';

const Sidebar = ({ role, currentView, isAuthenticated }) => {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore persistence failures
    }
  }, [collapsed]);

  if (!isAuthenticated) return null;

  const items = getRoleNavItems(role);

  return (
    <aside
      aria-label="Sidebar navigation"
      className={`hidden lg:flex shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 ${collapsed ? 'w-16' : 'w-60'}`}
    >
      <div className="flex items-center justify-between px-3 py-4 border-b border-slate-100">
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg" aria-label="EduSetu home">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white" aria-hidden="true">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="text-sm">EduSetu</span>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`p-2 rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${collapsed ? 'mx-auto' : 'ml-auto'}`}
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" aria-hidden="true" /> : <PanelLeftClose className="w-4 h-4" aria-hidden="true" />}
        </button>
      </div>

      <nav aria-label="Sidebar" className="flex-1 overflow-y-auto p-2 space-y-1">
        {items.map((item) => {
          const isActive = currentView === item.view;
          const Icon = item.icon;
          return (
            <Link
              key={item.view}
              to={viewToPath[item.view] || '/'}
              aria-current={isActive ? 'page' : undefined}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'} ${collapsed ? 'justify-center' : ''}`}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-2 border-t border-slate-100">
        <Link
          to="/profile"
          aria-current={currentView === 'profile' ? 'page' : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${collapsed ? 'justify-center' : ''}`}
        >
          <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center justify-center" aria-hidden="true">?</span>
          {!collapsed && <span>My Account</span>}
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
