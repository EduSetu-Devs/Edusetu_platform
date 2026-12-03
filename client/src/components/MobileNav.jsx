import React from 'react';
import { Link } from 'react-router';
import { User } from 'lucide-react';
import { viewToPath } from '../router/routes';
import { getRoleNavItems } from '../config/navigation';

/**
 * Mobile bottom navigation bar for authenticated users (shown below md).
 *
 * Surfaces the role's primary destinations + account. Real links with
 * aria-current; safe-area padding so it clears home indicators.
 */
const MobileNav = ({ role, currentView, isAuthenticated }) => {
  if (!isAuthenticated) return null;

  const items = getRoleNavItems(role)
    .filter((item) => item.primary)
    .slice(0, 3);

  const links = [...items, { view: 'profile', label: 'Account', icon: User }];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex items-stretch justify-around">
        {links.map((item) => {
          const isActive = currentView === item.view;
          const Icon = item.icon;
          return (
            <li key={item.view} className="flex-1">
              <Link
                to={viewToPath[item.view] || '/profile'}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 text-[10px] font-semibold min-h-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset ${isActive ? 'text-indigo-700' : 'text-slate-500'}`}
              >
                {Icon && <Icon className="w-5 h-5" aria-hidden="true" />}
                <span className="truncate max-w-[72px]">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default MobileNav;
