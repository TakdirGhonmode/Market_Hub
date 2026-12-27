import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Boxes,
  Layers,
  LayoutDashboard,
  Package,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  User,
  Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout, type DashboardNavItem } from '@/layouts/DashboardLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { RoleGuard } from '@/routes/RoleGuard';
import { LoadingScreen } from '@/components/animations';
import { ROUTES } from '@/constants/routes';

// Eager public entry routes for instant first paint
import { HomePage } from '@/pages/public/HomePage';
import { ProductsPage } from '@/pages/public/ProductsPage';
import { CategoriesPage } from '@/pages/public/CategoriesPage';
import { ProductDetailPage } from '@/pages/public/ProductDetailPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

// Lazy-loaded Auth, Customer, Seller, and Admin bundles
const lazyPage = <T extends Record<string, ComponentType>>(
  loader: () => Promise<T>,
  exportName: keyof T,
) => lazy(() => loader().then((m) => ({ default: m[exportName] })));

const LoginPage = lazyPage(() => import('@/pages/auth/LoginPage'), 'LoginPage');
const RegisterPage = lazyPage(() => import('@/pages/auth/RegisterPage'), 'RegisterPage');

const CustomerDashboard = lazyPage(
  () => import('@/pages/customer/CustomerDashboard'),
  'CustomerDashboard',
);
const CartPage = lazyPage(() => import('@/pages/customer/CartPage'), 'CartPage');
const CheckoutPage = lazyPage(() => import('@/pages/customer/CheckoutPage'), 'CheckoutPage');
const OrdersPage = lazyPage(() => import('@/pages/customer/OrdersPage'), 'OrdersPage');
const OrderDetailPage = lazyPage(
  () => import('@/pages/customer/OrderDetailPage'),
  'OrderDetailPage',
);
const ProfilePage = lazyPage(() => import('@/pages/customer/ProfilePage'), 'ProfilePage');
const ReviewsPage = lazyPage(() => import('@/pages/customer/ReviewsPage'), 'ReviewsPage');

const SellerDashboard = lazyPage(
  () => import('@/pages/seller/SellerDashboard'),
  'SellerDashboard',
);
const SellerProfilePage = lazyPage(
  () => import('@/pages/seller/SellerProfilePage'),
  'SellerProfilePage',
);
const SellerProductsPage = lazyPage(
  () => import('@/pages/seller/SellerProductsPage'),
  'SellerProductsPage',
);
const ProductFormPage = lazyPage(
  () => import('@/pages/seller/ProductFormPage'),
  'ProductFormPage',
);
const InventoryPage = lazyPage(() => import('@/pages/seller/InventoryPage'), 'InventoryPage');
const SellerOrdersPage = lazyPage(
  () => import('@/pages/seller/SellerOrdersPage'),
  'SellerOrdersPage',
);

const AdminDashboard = lazyPage(() => import('@/pages/admin/AdminDashboard'), 'AdminDashboard');
const AdminUsersPage = lazyPage(() => import('@/pages/admin/AdminUsersPage'), 'AdminUsersPage');
const AdminSellersPage = lazyPage(
  () => import('@/pages/admin/AdminSellersPage'),
  'AdminSellersPage',
);
const AdminCategoriesPage = lazyPage(
  () => import('@/pages/admin/AdminCategoriesPage'),
  'AdminCategoriesPage',
);
const AdminProductsPage = lazyPage(
  () => import('@/pages/admin/AdminProductsPage'),
  'AdminProductsPage',
);
const AdminOrdersPage = lazyPage(
  () => import('@/pages/admin/AdminOrdersPage'),
  'AdminOrdersPage',
);

const CUSTOMER_NAV: DashboardNavItem[] = [
  { to: ROUTES.CUSTOMER.DASHBOARD, label: 'Overview', icon: LayoutDashboard, end: true },
  { to: ROUTES.CUSTOMER.CART, label: 'Shopping Cart', icon: ShoppingBag },
  { to: ROUTES.CUSTOMER.ORDERS, label: 'My Orders', icon: Package },
  { to: ROUTES.CUSTOMER.REVIEWS, label: 'Reviews', icon: Star },
  { to: ROUTES.CUSTOMER.PROFILE, label: 'Profile & Seller', icon: User },
];

const SELLER_NAV: DashboardNavItem[] = [
  { to: ROUTES.SELLER.DASHBOARD, label: 'Overview', icon: LayoutDashboard, end: true },
  { to: ROUTES.SELLER.PRODUCTS, label: 'Products', icon: Package },
  { to: ROUTES.SELLER.INVENTORY, label: 'Inventory', icon: Boxes },
  { to: ROUTES.SELLER.ORDERS, label: 'Orders', icon: ShoppingCart },
  { to: ROUTES.SELLER.PROFILE, label: 'Store Profile', icon: Store },
];

const ADMIN_NAV: DashboardNavItem[] = [
  { to: ROUTES.ADMIN.DASHBOARD, label: 'Overview', icon: LayoutDashboard, end: true },
  { to: ROUTES.ADMIN.USERS, label: 'Users', icon: Users },
  { to: ROUTES.ADMIN.SELLERS, label: 'Sellers', icon: Store },
  { to: ROUTES.ADMIN.CATEGORIES, label: 'Categories', icon: Layers },
  { to: ROUTES.ADMIN.PRODUCTS, label: 'Catalog View', icon: Package },
  { to: ROUTES.ADMIN.ORDERS, label: 'Orders', icon: ShoppingBag },
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function AppRouter() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<LoadingScreen label="Loading workspace" />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Public Marketplace */}
            <Route element={<PublicLayout />}>
              <Route path={ROUTES.HOME} element={<HomePage />} />
              <Route path={ROUTES.PRODUCTS} element={<ProductsPage />} />
              <Route path={ROUTES.CATEGORIES} element={<CategoriesPage />} />
              <Route path={ROUTES.PRODUCT_DETAIL} element={<ProductDetailPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Authentication */}
            <Route element={<AuthLayout />}>
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            </Route>

            {/* Customer Workspace */}
            <Route
              path={ROUTES.CUSTOMER.ROOT}
              element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['CUSTOMER']}>
                    <DashboardLayout
                      title="Customer Portal"
                      subtitle="Cart, checkout, orders, and verified reviews"
                      navItems={CUSTOMER_NAV}
                      layoutIdPrefix="customer"
                    />
                  </RoleGuard>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to={ROUTES.CUSTOMER.DASHBOARD} replace />} />
              <Route path="dashboard" element={<CustomerDashboard />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="orders/:id" element={<OrderDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="reviews" element={<ReviewsPage />} />
            </Route>

            {/* Seller Studio */}
            <Route
              path={ROUTES.SELLER.ROOT}
              element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['SELLER']}>
                    <DashboardLayout
                      title="Seller Studio"
                      subtitle="Manage storefront catalog, inventory, and fulfillment"
                      navItems={SELLER_NAV}
                      layoutIdPrefix="seller"
                    />
                  </RoleGuard>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to={ROUTES.SELLER.DASHBOARD} replace />} />
              <Route path="dashboard" element={<SellerDashboard />} />
              <Route path="profile" element={<SellerProfilePage />} />
              <Route path="products" element={<SellerProductsPage />} />
              <Route path="products/new" element={<ProductFormPage />} />
              <Route path="products/:id/edit" element={<ProductFormPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="orders" element={<SellerOrdersPage />} />
            </Route>

            {/* Admin Console */}
            <Route
              path={ROUTES.ADMIN.ROOT}
              element={
                <ProtectedRoute>
                  <RoleGuard allowedRoles={['ADMIN']}>
                    <DashboardLayout
                      title="Admin Console"
                      subtitle="Platform users, seller moderation, categories, and orders"
                      navItems={ADMIN_NAV}
                      layoutIdPrefix="admin"
                    />
                  </RoleGuard>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to={ROUTES.ADMIN.DASHBOARD} replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="sellers" element={<AdminSellersPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
            </Route>
          </Routes>
        </AnimatePresence>
      </Suspense>
    </>
  );
}
