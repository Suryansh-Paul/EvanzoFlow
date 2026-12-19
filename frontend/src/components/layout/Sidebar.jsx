import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getNavItems } from './navConfig';

export const SIDEBAR_EXPANDED = 248;
export const SIDEBAR_COLLAPSED = 72;

function NavList({ collapsed, onNavigate }) {
  const { role, logout } = useAuth();
  const items = getNavItems(role);

  return (
    <div className="flex h-full flex-col">
      <nav aria-label="Primary" className="flex-1 space-y-1 px-3 py-5">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            aria-label={collapsed ? label : undefined}
            className={({ isActive }) =>
              `tooltip-host group relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${
                isActive ? 'bg-white/[0.05] text-fg' : 'text-fg-2 hover:bg-white/[0.03] hover:text-fg'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute -left-3 top-2 h-6 w-[2px] rounded-full bg-white" aria-hidden="true" />}
                <Icon size={18} className={`shrink-0 transition-colors ${isActive ? 'text-white' : 'text-fg-3 group-hover:text-fg-2'}`} />
                {!collapsed && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} className="truncate">
                    {label}
                  </motion.span>
                )}
                {collapsed && <span className="tooltip" aria-hidden="true">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-3 py-4">
        <button
          type="button"
          onClick={logout}
          aria-label={collapsed ? 'Sign out' : undefined}
          className="tooltip-host flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-fg-2 transition-colors hover:bg-white/[0.03] hover:text-fg"
        >
          <LogOut size={18} className="shrink-0 text-fg-3" />
          {!collapsed && <span>Sign out</span>}
          {collapsed && <span className="tooltip" aria-hidden="true">Sign out</span>}
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ isDesktop, collapsed, mobileOpen, onCloseMobile }) {
  const reduce = useReducedMotion();
  const { pathname } = useLocation();

  useEffect(() => {
    onCloseMobile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCloseMobile();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  if (isDesktop) {
    return (
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED }}
        transition={{ duration: reduce ? 0 : 0.2, ease: 'easeOut' }}
        className="fixed bottom-0 left-0 top-16 z-30 border-r border-line bg-black/70 backdrop-blur-sm"
        aria-label="Sidebar"
      >
        <NavList collapsed={collapsed} />
      </motion.aside>
    );
  }

  return (
    <AnimatePresence>
      {mobileOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 top-16 z-30 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <motion.aside
            key="drawer"
            initial={{ x: -SIDEBAR_EXPANDED }}
            animate={{ x: 0 }}
            exit={{ x: -SIDEBAR_EXPANDED }}
            transition={{ duration: reduce ? 0 : 0.2, ease: 'easeOut' }}
            style={{ width: SIDEBAR_EXPANDED }}
            className="fixed bottom-0 left-0 top-16 z-40 border-r border-line-2 bg-surface-2"
            aria-label="Sidebar"
          >
            <NavList collapsed={false} onNavigate={onCloseMobile} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
