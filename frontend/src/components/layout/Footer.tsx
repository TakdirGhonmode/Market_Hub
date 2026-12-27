import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store/authStore';
import { getDashboardPathForRole } from '@/hooks/roleHome';

export function Footer() {
  const user = useAuthStore((s) => s.user);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-navy-800/40 bg-navy-950 text-navy-200">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <BrandLogo variant="light" showTagline />
          <p className="max-w-xs text-sm leading-relaxed text-navy-300">
            A multi-vendor marketplace engineered for transparent checkout, verified-purchase
            reviews, and independent storefronts.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="font-display text-xs font-bold tracking-widest text-white uppercase">
            Marketplace
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to={ROUTES.HOME} className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link to={ROUTES.PRODUCTS} className="transition-colors hover:text-white">
                All Products
              </Link>
            </li>
            <li>
              <Link to={ROUTES.CATEGORIES} className="transition-colors hover:text-white">
                Categories
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-display text-xs font-bold tracking-widest text-white uppercase">
            Account
          </h4>
          <ul className="space-y-2 text-sm">
            {user ? (
              <li>
                <Link
                  to={getDashboardPathForRole(user.role)}
                  className="transition-colors hover:text-white"
                >
                  My Dashboard
                </Link>
              </li>
            ) : (
              <>
                <li>
                  <Link to={ROUTES.LOGIN} className="transition-colors hover:text-white">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.REGISTER} className="transition-colors hover:text-white">
                    Create Account
                  </Link>
                </li>
              </>
            )}
            {user?.role === 'CUSTOMER' && (
              <>
                <li>
                  <Link to={ROUTES.CUSTOMER.CART} className="transition-colors hover:text-white">
                    Shopping Cart
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.CUSTOMER.ORDERS} className="transition-colors hover:text-white">
                    Order History
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-display text-xs font-bold tracking-widest text-white uppercase">
            Commerce Guarantees
          </h4>
          <ul className="space-y-2 text-sm text-navy-300">
            <li>Multi-vendor split order tracking</li>
            <li>Pessimistic stock locking at checkout</li>
            <li>Verified delivered-order reviews</li>
            <li>Prices displayed in INR (&#8377;)</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-navy-400">
          <p>&copy; {year} MarketHub. All rights reserved.</p>
          <p>Connected to MarketHub Spring Boot REST API</p>
        </div>
      </div>
    </footer>
  );
}
