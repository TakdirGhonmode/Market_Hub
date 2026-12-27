import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { IndianRupee, ShoppingBag, Store, Users } from 'lucide-react';
import { AnimatedCounter, PageTransition, StaggerGroup, StaggerItem } from '@/components/animations';
import { ErrorState } from '@/components/common';
import { Card, Skeleton } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { ROUTES } from '@/constants/routes';
import { adminUserApi, orderApi } from '@/services';
import { formatCurrency } from '@/utils/formatCurrency';

const STATUS_COLORS: Record<string, string> = {
  PLACED: '#2563EB',
  DISPATCHED: '#D97706',
  DELIVERED: '#059669',
  CANCELLED: '#DC2626',
};

export function AdminDashboard() {
  const { data: users, isLoading: uLoad } = useQuery({
    queryKey: QUERY_KEYS.adminUsers,
    queryFn: adminUserApi.listUsers,
  });
  const { data: sellers, isLoading: sLoad } = useQuery({
    queryKey: QUERY_KEYS.adminSellers,
    queryFn: adminUserApi.listSellers,
  });
  const { data: orders, isLoading: oLoad, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.adminOrders,
    queryFn: orderApi.adminOrders,
  });

  const analytics = useMemo(() => {
    const allOrders = orders ?? [];
    const gmv = allOrders.reduce((sum, o) => sum + Number(o.total), 0);
    const pendingSellers = (sellers ?? []).filter((s) => s.status === 'PENDING').length;

    const statusCounts: Record<string, number> = {
      PLACED: 0,
      DISPATCHED: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };
    const byDayMap = new Map<string, number>();

    allOrders.forEach((o) => {
      const dayKey = o.createdAt ? o.createdAt.slice(0, 10) : 'Unknown';
      byDayMap.set(dayKey, (byDayMap.get(dayKey) ?? 0) + Number(o.total));
      o.sellerOrders.forEach((so) => {
        statusCounts[so.status] = (statusCounts[so.status] ?? 0) + 1;
      });
    });

    const dailyRevenue = Array.from(byDayMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({ date, total }));

    const statusSeries = Object.entries(statusCounts).map(([name, count]) => ({
      name,
      count,
    }));

    return { gmv, pendingSellers, dailyRevenue, statusSeries };
  }, [orders, sellers]);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-bold tracking-widest text-accent-600 uppercase">
            Platform Operations
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900">
            Admin Overview
          </h2>
          <p className="text-sm text-ink-muted">
            Every metric and chart below is computed live from real backend admin endpoints.
          </p>
        </div>

        <StaggerGroup immediate className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <Card className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Gross Order Volume</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-navy-900 tabular-nums">
                  {formatCurrency(analytics.gmv)}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
                <IndianRupee className="h-5 w-5" />
              </span>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Link to={ROUTES.ADMIN.ORDERS} className="block">
              <Card interactive className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Total Orders</p>
                  <AnimatedCounter
                    value={orders?.length ?? 0}
                    className="mt-1 block font-display text-3xl font-extrabold text-navy-900"
                  />
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                  <ShoppingBag className="h-5 w-5" />
                </span>
              </Card>
            </Link>
          </StaggerItem>
          <StaggerItem>
            <Link to={ROUTES.ADMIN.USERS} className="block">
              <Card interactive className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Registered Users</p>
                  <AnimatedCounter
                    value={users?.length ?? 0}
                    className="mt-1 block font-display text-3xl font-extrabold text-navy-900"
                  />
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-info-50 text-info-700">
                  <Users className="h-5 w-5" />
                </span>
              </Card>
            </Link>
          </StaggerItem>
          <StaggerItem>
            <Link to={ROUTES.ADMIN.SELLERS} className="block">
              <Card interactive className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Pending Sellers</p>
                  <AnimatedCounter
                    value={analytics.pendingSellers}
                    className="mt-1 block font-display text-3xl font-extrabold text-navy-900"
                  />
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning-50 text-warning-700">
                  <Store className="h-5 w-5" />
                </span>
              </Card>
            </Link>
          </StaggerItem>
        </StaggerGroup>

        {isError ? (
          <ErrorState title="Could not load admin analytics" error={error} onRetry={() => refetch()} />
        ) : uLoad || sLoad || oLoad ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-76 rounded-2xl" />
            <Skeleton className="h-76 rounded-2xl" />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-base font-bold text-navy-900">
                Daily Order Volume (&#8377;)
              </h3>
              {analytics.dailyRevenue.length > 0 ? (
                <div className="h-68 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.dailyRevenue}>
                      <defs>
                        <linearGradient id="gmvGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0B1220" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0B1220" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E3E8EF" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                      <Tooltip
                        formatter={(val: number) => formatCurrency(val)}
                        contentStyle={{ borderRadius: 12, border: '1px solid #E3E8EF' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        stroke="#0B1220"
                        strokeWidth={2.5}
                        fill="url(#gmvGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-68 items-center justify-center text-xs text-ink-muted">
                  No orders recorded yet.
                </div>
              )}
            </Card>

            <Card className="space-y-4 lg:col-span-5">
              <h3 className="font-display text-base font-bold text-navy-900">
                Vendor Packages by Status
              </h3>
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.statusSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E8EF" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E3E8EF' }} />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {analytics.statusSeries.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#0B1220'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
