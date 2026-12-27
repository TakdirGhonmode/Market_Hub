import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Package, ShoppingBag, Store, Truck } from 'lucide-react';
import { AnimatedCounter, PageTransition, StaggerGroup, StaggerItem } from '@/components/animations';
import { EmptyState, ErrorState, OrderStatusBadge, SellerStatusBadge } from '@/components/common';
import { Button, Card, Skeleton } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { orderDetailPath, ROUTES } from '@/constants/routes';
import { orderApi } from '@/services';
import { useCartCount } from '@/hooks/useCart';
import { useAuthStore } from '@/store/authStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDate } from '@/utils/formatDate';

export function CustomerDashboard() {
  const user = useAuthStore((s) => s.user);
  const sellerProfile = useAuthStore((s) => s.sellerProfile);
  const cartCount = useCartCount();

  const { data: orders, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.orders,
    queryFn: orderApi.mine,
  });

  const totalSpent = orders?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0;
  const activeSellerOrders =
    orders?.reduce(
      (sum, o) =>
        sum +
        o.sellerOrders.filter((so) => so.status === 'PLACED' || so.status === 'DISPATCHED').length,
      0,
    ) ?? 0;

  return (
    <PageTransition>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-accent-600 uppercase">
              Customer Overview
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900">
              Welcome back, {user?.name}
            </h2>
          </div>
          <Link to={ROUTES.PRODUCTS}>
            <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Continue Shopping</Button>
          </Link>
        </div>

        {/* KPI Cards */}
        <StaggerGroup immediate className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total Orders', value: orders?.length ?? 0, icon: Package },
            { label: 'Active Shipments', value: activeSellerOrders, icon: Truck },
            { label: 'Items in Cart', value: cartCount, icon: ShoppingBag },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <StaggerItem key={stat.label}>
                <Card className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-ink-muted">{stat.label}</p>
                    <AnimatedCounter
                      value={stat.value}
                      className="mt-1 block font-display text-3xl font-extrabold text-navy-900"
                    />
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                    <Icon className="h-5 w-5" />
                  </span>
                </Card>
              </StaggerItem>
            );
          })}
          <StaggerItem>
            <Card className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Order Volume</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-navy-900 tabular-nums">
                  {formatCurrency(totalSpent)}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
                <Store className="h-5 w-5" />
              </span>
            </Card>
          </StaggerItem>
        </StaggerGroup>

        {/* Seller Application Banner */}
        <Card className="flex flex-wrap items-center justify-between gap-4 bg-navy-900 text-white">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-display text-base font-bold text-white">
                {sellerProfile ? `Seller Application: ${sellerProfile.storeName}` : 'Want to sell on MarketHub?'}
              </h3>
              {sellerProfile && <SellerStatusBadge status={sellerProfile.status} />}
            </div>
            <p className="max-w-xl text-xs text-navy-200">
              {sellerProfile
                ? sellerProfile.status === 'APPROVED'
                  ? 'Your store is approved. Sign back in or refresh if your navigation still shows Customer.'
                  : 'Your application is awaiting administrator review.'
                : 'Submit a seller application from your profile to start listing products once approved by Admin.'}
            </p>
          </div>
          <Link to={ROUTES.CUSTOMER.PROFILE}>
            <Button variant="accent" size="sm">
              {sellerProfile ? 'View Status' : 'Apply Now'}
            </Button>
          </Link>
        </Card>

        {/* Recent Orders */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-navy-900">Recent Orders</h3>
            <Link
              to={ROUTES.CUSTOMER.ORDERS}
              className="text-xs font-semibold text-navy-700 hover:text-accent-600"
            >
              View all &rarr;
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-2xl" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState title="Could not load orders" error={error} onRetry={() => refetch()} />
          ) : orders && orders.length > 0 ? (
            <div className="space-y-3">
              {orders.slice(0, 5).map((order) => (
                <Link key={order.id} to={orderDetailPath(order.id)} className="block">
                  <Card
                    interactive
                    padding="sm"
                    className="flex flex-wrap items-center justify-between gap-4 sm:px-6"
                  >
                    <div className="space-y-0.5">
                      <p className="font-display text-sm font-bold text-navy-900">
                        Order #{order.id}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {formatDate(order.createdAt)} &middot; {order.sellerOrders.length} vendor
                        package{order.sellerOrders.length === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {order.sellerOrders.slice(0, 2).map((so) => (
                        <OrderStatusBadge key={so.id} status={so.status} />
                      ))}
                      <span className="ml-2 font-display text-base font-extrabold text-navy-900 tabular-nums">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Package}
              title="No orders yet"
              description="Once you complete checkout, your multi-vendor orders and shipment timelines will appear here."
              action={
                <Link to={ROUTES.PRODUCTS}>
                  <Button size="sm">Browse Products</Button>
                </Link>
              }
            />
          )}
        </div>
      </div>
    </PageTransition>
  );
}
