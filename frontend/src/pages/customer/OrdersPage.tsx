import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Package } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { EmptyState, ErrorState, OrderStatusBadge } from '@/components/common';
import { Button, Card, Skeleton, Tabs } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { orderDetailPath, ROUTES } from '@/constants/routes';
import { orderApi } from '@/services';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';
import type { OrderStatus } from '@/types/api';

type OrderFilter = 'ALL' | OrderStatus;

export function OrdersPage() {
  const [filter, setFilter] = useState<OrderFilter>('ALL');
  const { data: orders, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.orders,
    queryFn: orderApi.mine,
  });

  const filtered = useMemo(() => {
    if (!orders) return [];
    if (filter === 'ALL') return orders;
    return orders.filter((o) => o.sellerOrders.some((so) => so.status === filter));
  }, [orders, filter]);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">My Orders</h2>
            <p className="text-sm text-ink-muted">
              Track vendor packages, retry failed payments, and review delivered products.
            </p>
          </div>
          <Tabs<OrderFilter>
            layoutGroupId="customer-orders-filter"
            value={filter}
            onChange={setFilter}
            items={[
              { id: 'ALL', label: 'All', count: orders?.length ?? 0 },
              { id: 'PLACED', label: 'Placed' },
              { id: 'DISPATCHED', label: 'Dispatched' },
              { id: 'DELIVERED', label: 'Delivered' },
              { id: 'CANCELLED', label: 'Cancelled' },
            ]}
          />
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState title="Could not load orders" error={error} onRetry={() => refetch()} />
        ) : filtered.length > 0 ? (
          <div className="space-y-4">
            {filtered.map((order) => (
              <Link key={order.id} to={orderDetailPath(order.id)} className="block">
                <Card interactive className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
                    <div>
                      <p className="font-display text-base font-bold text-navy-900">
                        Order #{order.id}
                      </p>
                      <p className="text-xs text-ink-muted">{formatDateTime(order.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-extrabold text-navy-900 tabular-nums">
                        {formatCurrency(order.total)}
                      </span>
                      <ArrowRight className="h-4 w-4 text-ink-muted" />
                    </div>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {order.sellerOrders.map((so) => (
                      <div
                        key={so.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy-900">{so.storeName}</p>
                          <p className="text-ink-muted">
                            {so.items.reduce((s, i) => s + i.quantity, 0)} item(s) &middot;{' '}
                            {formatCurrency(so.subtotal)}
                          </p>
                        </div>
                        <OrderStatusBadge status={so.status} />
                      </div>
                    ))}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Package}
            title="No orders match this view"
            description="Orders placed through checkout will appear here automatically."
            action={
              <Link to={ROUTES.PRODUCTS}>
                <Button size="sm">Shop Marketplace</Button>
              </Link>
            }
          />
        )}
      </div>
    </PageTransition>
  );
}
