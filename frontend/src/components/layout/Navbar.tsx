import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useCategories } from '@/hooks/useCatalog';
import { useCartCount } from '@/hooks/useCart';
import { getDashboardPathForRole } from '@/hooks/roleHome';
import { queryClient } from '@/context/QueryProvider';
import { ROUTES } from '@/constants/routes';
import { BrandLogo } from '@/components/common/BrandLogo';
import { RoleBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { EASE_PREMIUM, SPRING_SNAPPY } from '@/components/animations/motion';
import { cn } from '@/utils/cn';

export function Navbar() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const mobileOpen = useUiStore((s) => s.mobileMenuOpen);
  const setMobileOpen = useUiStore((s) => s.setMobileMenuOpen);
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: categories } = useCategories();
  const cartCount = useCartCount();

  const [scrolled, setScrolled] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const catRef = useRef<HTMLDivElement | null>(null);
  const userRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = () => {
    setUserOpen(false);
    setMobileOpen(false);
    logout();
    queryClient.clear();
    pushToast({ variant: 'info', title: 'Signed out', description: 'See you back soon.' });
    navigate(ROUTES.HOME);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative px-1 py-2 text-sm font-semibold transition-colors',
      isActive ? 'text-navy-900' : 'text-ink-secondary hover:text-navy-900',
    );

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 w-full transition-all duration-300',
          scrolled
            ? 'border-b border-border bg-surface/95 shadow-xs backdrop-blur-md'
            : 'border-b border-border/60 bg-surface',
        )}
      >
        <div
          className={cn(
            'container-page flex items-center justify-between gap-4 transition-[height] duration-300',
            scrolled ? 'h-16' : 'h-18.5',
          )}
        >
          {/* Left: Logo + Desktop Nav */}
          <div className="flex items-center gap-8">
            <Link to={ROUTES.HOME} className="group shrink-0" aria-label="MarketHub Home">
              <BrandLogo
                size="md"
                className="transition-transform duration-200 group-hover:scale-[1.015]"
              />
            </Link>

            <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
              <NavLink to={ROUTES.HOME} end className={navLinkClass}>
                {({ isActive }) => (
                  <>
                    Home
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-dot"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-navy-900"
                      />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink to={ROUTES.PRODUCTS} className={navLinkClass}>
                {({ isActive }) => (
                  <>
                    Products
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-dot"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-navy-900"
                      />
                    )}
                  </>
                )}
              </NavLink>

              {/* Categories Dropdown */}
              <div ref={catRef} className="relative">
                <button
                  type="button"
                  onClick={() => setCatOpen((v) => !v)}
                  aria-expanded={catOpen}
                  className="inline-flex cursor-pointer items-center gap-1 py-2 text-sm font-semibold text-ink-secondary transition-colors hover:text-navy-900"
                >
                  Categories
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 transition-transform duration-200',
                      catOpen && 'rotate-180',
                    )}
                  />
                </button>

                <AnimatePresence>
                  {catOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: EASE_PREMIUM }}
                      className="absolute top-full left-0 mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-lg"
                    >
                      <Link
                        to={ROUTES.CATEGORIES}
                        onClick={() => setCatOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-surface-subtle"
                      >
                        <span>All Categories</span>
                        <span className="text-xs text-accent-600">&rarr;</span>
                      </Link>
                      {categories && categories.length > 0 && (
                        <div className="my-1.5 border-t border-border" />
                      )}
                      <div className="max-h-64 overflow-y-auto">
                        {categories && categories.length > 0 ? (
                          categories.map((cat) => (
                            <Link
                              key={cat.id}
                              to={`${ROUTES.PRODUCTS}?categoryId=${cat.id}`}
                              onClick={() => setCatOpen(false)}
                              className="block rounded-xl px-3.5 py-2 text-sm text-ink-secondary transition-colors hover:bg-navy-50 hover:text-navy-900"
                            >
                              {cat.name}
                            </Link>
                          ))
                        ) : (
                          <p className="px-3.5 py-3 text-xs text-ink-muted">
                            Categories will appear once added by Admin.
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-subtle px-3 text-sm text-ink-muted transition-colors hover:border-navy-300 hover:bg-surface hover:text-navy-900 lg:w-52 lg:justify-between"
            >
              <span className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <span className="hidden text-xs font-medium lg:inline">Search products...</span>
              </span>
              <kbd className="hidden rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-subtle lg:inline">
                /
              </kbd>
            </button>

            {(!user || user.role === 'CUSTOMER') && (
              <Link
                to={user ? ROUTES.CUSTOMER.CART : ROUTES.LOGIN}
                aria-label="Shopping cart"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-navy-900 transition-colors hover:border-navy-300 hover:bg-surface-subtle"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                <AnimatePresence>
                  {user?.role === 'CUSTOMER' && cartCount > 0 && (
                    <motion.span
                      key={cartCount}
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={SPRING_SNAPPY}
                      className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-600 px-1 text-[10px] font-bold text-white tabular-nums shadow-xs"
                    >
                      {cartCount > 99 ? '99+' : cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            )}

            {/* Desktop User Menu / Auth CTAs */}
            {user ? (
              <div ref={userRef} className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setUserOpen((v) => !v)}
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm font-semibold text-navy-900 transition-colors hover:border-navy-300 hover:bg-surface-subtle"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-navy-900 text-[11px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-28 truncate">{user.name}</span>
                  <ChevronDown
                    className={cn('h-3.5 w-3.5 text-ink-muted transition-transform', userOpen && 'rotate-180')}
                  />
                </button>

                <AnimatePresence>
                  {userOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: EASE_PREMIUM }}
                      className="absolute top-full right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-lg"
                    >
                      <div className="border-b border-border px-3 py-2.5">
                        <p className="truncate font-display text-sm font-bold text-navy-900">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-ink-muted">{user.email}</p>
                        <div className="mt-2">
                          <RoleBadge role={user.role} />
                        </div>
                      </div>
                      <div className="mt-1.5 space-y-0.5">
                        <Link
                          to={getDashboardPathForRole(user.role)}
                          onClick={() => setUserOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-navy-50 hover:text-navy-900"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </Link>
                        {user.role === 'CUSTOMER' && (
                          <>
                            <Link
                              to={ROUTES.CUSTOMER.ORDERS}
                              onClick={() => setUserOpen(false)}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-navy-50 hover:text-navy-900"
                            >
                              <Package className="h-4 w-4" />
                              My Orders
                            </Link>
                            <Link
                              to={ROUTES.CUSTOMER.PROFILE}
                              onClick={() => setUserOpen(false)}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-navy-50 hover:text-navy-900"
                            >
                              <User className="h-4 w-4" />
                              Profile
                            </Link>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-danger-700 transition-colors hover:bg-danger-50"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link to={ROUTES.LOGIN}>
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to={ROUTES.REGISTER}>
                  <Button size="sm">Get Started</Button>
                </Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-navy-900 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-navy-950/50 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.32, ease: EASE_PREMIUM }}
              className="absolute top-0 right-0 flex h-full w-full max-w-xs flex-col border-l border-border bg-surface shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-navy-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">
                <motion.nav
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.05 } },
                  }}
                  className="space-y-1"
                >
                  {[
                    { to: ROUTES.HOME, label: 'Home' },
                    { to: ROUTES.PRODUCTS, label: 'Products' },
                    { to: ROUTES.CATEGORIES, label: 'Categories' },
                    ...(user
                      ? [{ to: getDashboardPathForRole(user.role), label: 'Dashboard' }]
                      : []),
                    ...(user?.role === 'CUSTOMER'
                      ? [
                          { to: ROUTES.CUSTOMER.CART, label: `Cart (${cartCount})` },
                          { to: ROUTES.CUSTOMER.ORDERS, label: 'My Orders' },
                          { to: ROUTES.CUSTOMER.PROFILE, label: 'Profile' },
                        ]
                      : []),
                  ].map((item) => (
                    <motion.div
                      key={item.to}
                      variants={{
                        hidden: { opacity: 0, x: 16 },
                        visible: { opacity: 1, x: 0, transition: { duration: 0.25 } },
                      }}
                    >
                      <Link
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3.5 py-3 font-display text-base font-semibold text-navy-900 transition-colors hover:bg-surface-subtle"
                      >
                        {item.label}
                      </Link>
                    </motion.div>
                  ))}
                </motion.nav>
              </div>

              <div className="border-t border-border bg-surface-subtle/60 p-5">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-navy-900">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-ink-muted">{user.email}</p>
                      </div>
                      <RoleBadge role={user.role} />
                    </div>
                    <Button variant="outline" className="w-full" onClick={handleLogout}>
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link to={ROUTES.LOGIN} onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Sign in
                      </Button>
                    </Link>
                    <Link to={ROUTES.REGISTER} onClick={() => setMobileOpen(false)}>
                      <Button className="w-full">Register</Button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
