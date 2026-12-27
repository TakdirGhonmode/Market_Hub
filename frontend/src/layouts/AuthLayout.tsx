import { Link, Outlet } from 'react-router-dom';
import { ShieldCheck, Store, Truck } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ROUTES } from '@/constants/routes';

export function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Editorial Navy Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy-900 p-12 text-white lg:col-span-5 lg:flex">
        <div aria-hidden="true" className="editorial-grid-dark pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-accent-500/15 blur-3xl"
        />

        <div className="relative z-10">
          <Link to={ROUTES.HOME}>
            <BrandLogo variant="light" size="lg" showTagline />
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-white">
            One platform for buyers, approved sellers, and operators.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-navy-200">
            Role-separated accounts keep commerce secure — every purchase, dispatch, refund, and
            verified review is backed by transactional Spring Boot APIs.
          </p>
          <div className="space-y-3 pt-2 text-sm text-navy-100">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <ShieldCheck className="h-4 w-4 text-accent-300" />
              </span>
              <span>Stateless JWT authentication with DB-backed role guards</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <Truck className="h-4 w-4 text-accent-300" />
              </span>
              <span>Automatic multi-vendor order splitting &amp; shipment tracking</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <Store className="h-4 w-4 text-accent-300" />
              </span>
              <span>Apply to become an approved seller directly from your profile</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-navy-400">
          MarketHub &middot; Curated Multi-Vendor Marketplace
        </p>
      </aside>

      {/* Form Panel */}
      <main className="flex flex-col items-center justify-center bg-canvas px-5 py-12 sm:px-8 lg:col-span-7">
        <div className="mb-8 lg:hidden">
          <Link to={ROUTES.HOME}>
            <BrandLogo size="md" showTagline />
          </Link>
        </div>
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
