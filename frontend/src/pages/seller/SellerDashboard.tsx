import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Boxes, IndianRupee, Package, ShoppingCart } from 'lucide-react';
import { AnimatedCounter, PageTransition, StaggerGroup, StaggerItem } from '@/components/animations';
import { ErrorState, OrderStatusBadge, SellerStatusBadge } from '@/components/common';
import { Button, Card, Skeleton } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { ROUTES } from '@/constants/routes';
import { orderApi, productApi } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { SellerStatusBanner } from './SellerStatusBanner';

const STATUS_COLORS: Record<string, string> = {
  PLACED: '#2563EB',
  DISPATCHED: '#D97706',
  DELIVERED: '#059669',
  CANCELLED: '#DC2626',
};

export function SellerDashboard() {
  const sellerProfile = useAuthStore((s) => s.sellerProfile);
  const isApproved = sellerProfile?.status === 'APPROVED';

  const {
    data: orders,
    isLoading: ordersLoading,
    isError: ordersError,
    error: ordersErr,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: QUERY_KEYS.sellerOrders,
    queryFn: orderApi.sellerOrders,
  });

  const { data: myProducts } = useQuery({
    queryKey: QUERY_KEYS.myProducts(0, 100),
    queryFn: () => productApi.mine(0, 100),
    enabled: isApproved,
    retry: false,
  });

  const stats = useMemo(() => {
    const activeOrders = orders ?? [];
    const revenue = activeOrders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.subtotal), 0);
    const pendingDispatch = activeOrders.filter((o) => o.status === 'PLACED').length;
    const byStatus = ['PLACED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'].map((status) => ({
      name: status,
      count: activeOrders.filter((o) => o.status === status).length,
      revenue: activeOrders
        .filter((o) => o.status === status)
        .reduce((sum, o) => sum + Number(o.subtotal), 0),
    }));
    const activeCount = myProducts?.items.filter((p) => p.active).length ?? 0;
    const inactiveCount = myProducts?.items.filter((p) => !p.active).length ?? 0;
    return { revenue, pendingDispatch, byStatus, activeCount, inactiveCount };
  }, [orders, myProducts]);

  return (
    <PageTransition>
      <div className="space-y-6">
        <SellerStatusBanner />

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl font-extrabold text-navy-900">
                {sellerProfile?.storeName || 'Seller Studio'}
              </h2>
              {sellerProfile && <SellerStatusBadge status={sellerProfile.status} />}
            </div>
            <p className="text-sm text-ink-muted">
              Live analytics derived directly from your seller orders and product listings.
            </p>
          </div>
          {isApproved && (
            <Link to={ROUTES.SELLER.PRODUCT_NEW}>
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Add New Product</Button>
            </Link>
          )}
        </div>

        {/* KPI Cards */}
        <StaggerGroup immediate className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <Card className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Net Order Revenue</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-navy-900 tabular-nums">
                  {formatCurrency(stats.revenue)}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
                <IndianRupee className="h-5 w-5" />
              </span>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Total Seller Orders</p>
                <AnimatedCounter
                  value={orders?.length ?? 0}
                  className="mt-1 block font-display text-3xl font-extrabold text-navy-900"
                />
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                <ShoppingCart className="h-5 w-5" />
              </span>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Awaiting Dispatch</p>
                <AnimatedCounter
                  value={stats.pendingDispatch}
                  className="mt-1 block font-display text-3xl font-extrabold text-navy-900"
                />
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-info-50 text-info-700">
                <Boxes className="h-5 w-5" />
              </span>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Active Listings</p>
                <AnimatedCounter
                  value={stats.activeCount}
                  className="mt-1 block font-display text-3xl font-extrabold text-navy-900"
                />
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-700">
                <Package className="h-5 w-5" />
              </span>
            </Card>
          </StaggerItem>
        </StaggerGroup>

        {/* Real Recharts Visualizations */}
        {ordersLoading ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-72 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        ) : ordersError ? (
          <ErrorState
            title="Could not load seller orders"
            error={ordersErr}
            onRetry={() => refetchOrders()}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-base font-bold text-navy-900">
                Revenue by Order Status (&#8377;)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.byStatus}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E8EF" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip
                      formatter={(val: number) => formatCurrency(val)}
                      contentStyle={{ borderRadius: 12, border: '1px solid #E3E8EF' }}
                    />
                    <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
                      {stats.byStatus.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#0B1220'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="space-y-4 lg:col-span-5">
              <h3 className="font-display text-base font-bold text-navy-900">
                Product Listing Status
              </h3>
              {stats.activeCount + stats.inactiveCount > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Active', value: stats.activeCount },
                          { name: 'Inactive', value: stats.inactiveCount },
                        ]}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={84}
                        paddingAngle={3}
                      >
                        <Cell fill="#0B1220" />
                        <Cell fill="#CBD5E1" />
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E3E8EF' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center text-xs text-ink-muted">
                  Add your first product to view listing breakdown.
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Recent Seller Orders */}
        {orders && orders.length > 0 && (
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-navy-900">Recent Orders</h3>
              <Link
                to={ROUTES.SELLER.ORDERS}
                className="text-xs font-semibold text-navy-700 hover:text-accent-600"
              >
                Manage fulfillment &rarr;
              </Link>
            </div>
            <div className="divide-y divide-border">
              {orders.slice(0, 5).map((so) => (
                <div
                  key={so.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-navy-900">
                      Seller Order #{so.id}{' '}
                      <span className="text-xs font-normal text-ink-muted">
                        (Parent Order #{so.orderId})
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted">{so.items.length} item line(s)</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <OrderStatusBadge status={so.status} />
                    <span className="font-bold text-navy-900 tabular-nums">
                      {formatCurrency(so.subtotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </PageTransition>
  );
}
