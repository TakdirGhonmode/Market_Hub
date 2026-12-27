import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { queryClient } from '@/context/QueryProvider';
import { BrandLogo } from '@/components/common/BrandLogo';
import { RoleBadge } from '@/components/common/StatusBadge';
import { ROUTES } from '@/constants/routes';
import { EASE_PREMIUM, SPRING_SNAPPY } from '@/components/animations/motion';
import { cn } from '@/utils/cn';

export interface DashboardNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  navItems: DashboardNavItem[];
  layoutIdPrefix: string;
}

export function DashboardLayout({ title, subtitle, navItems, layoutIdPrefix }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const pushToast = useUiStore((s) => s.pushToast);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    queryClient.clear();
    pushToast({ variant: 'info', title: 'Signed out' });
    navigate(ROUTES.HOME);
  };

  const renderLinks = (isMobile = false) => (
    <nav className="space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                isActive ? 'text-white' : 'text-navy-200 hover:bg-white/8 hover:text-white',
                !isMobile && collapsed && 'justify-center px-2',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId={`${layoutIdPrefix}-${isMobile ? 'mobile' : 'desktop'}-active`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 -z-0 rounded-xl bg-accent-600 shadow-xs"
                  />
                )}
                <Icon className="relative z-10 h-4.5 w-4.5 shrink-0" />
                {(isMobile || !collapsed) && <span className="relative z-10 truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-navy-800 bg-navy-900 text-white transition-[width] duration-300 lg:flex',
          collapsed ? 'w-[76px]' : 'w-64',
        )}
      >
        <div
          className={cn(
            'flex h-17 items-center border-b border-white/10 px-4',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <Link to={ROUTES.HOME} aria-label="MarketHub Home">
            {collapsed ? (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 font-display text-sm font-extrabold text-white">
                M
              </span>
            ) : (
              <BrandLogo variant="light" size="sm" />
            )}
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">{renderLinks(false)}</div>

        <div className="border-t border-white/10 p-3 space-y-1.5">
          <Link
            to={ROUTES.HOME}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-navy-300 transition-colors hover:bg-white/8 hover:text-white',
              collapsed && 'justify-center px-2',
            )}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Back to Store</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              'flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-navy-300 transition-colors hover:bg-danger-600/20 hover:text-white',
              collapsed && 'justify-center px-2',
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-navy-950/55"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="relative z-10 flex h-full w-68 flex-col bg-navy-900 text-white shadow-xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                <BrandLogo variant="light" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close sidebar"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-navy-200 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{renderLinks(true)}</div>
              <div className="border-t border-white/10 p-3 space-y-1">
                <Link
                  to={ROUTES.HOME}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-navy-300 hover:bg-white/8 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Store
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-navy-300 hover:bg-danger-600/20 hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-17 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border text-navy-900 lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-navy-900 lg:flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold text-navy-900 sm:text-lg">
                {title}
              </h1>
              {subtitle && <p className="hidden truncate text-xs text-ink-muted sm:block">{subtitle}</p>}
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-navy-900">{user.name}</p>
                <p className="text-[11px] text-ink-muted">{user.email}</p>
              </div>
              <RoleBadge role={user.role} />
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
