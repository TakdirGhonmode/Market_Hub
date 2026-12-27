import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Info, Star } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { EmptyState, ErrorState } from '@/components/common';
import { Button, Card, Skeleton } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { productDetailPath, ROUTES } from '@/constants/routes';
import { orderApi } from '@/services';

export function ReviewsPage() {
  const { data: orders, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.orders,
    queryFn: orderApi.mine,
  });

  const deliveredProducts = useMemo(() => {
    const map = new Map<number, { productId: number; productName: string; storeName: string }>();
    orders?.forEach((o) =>
      o.sellerOrders
        .filter((so) => so.status === 'DELIVERED')
        .forEach((so) =>
          so.items.forEach((item) => {
            if (!map.has(item.productId)) {
              map.set(item.productId, {
                productId: item.productId,
                productName: item.productName,
                storeName: so.storeName,
              });
            }
          }),
        ),
    );
    return Array.from(map.values());
  }, [orders]);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Product Reviews</h2>
          <p className="text-sm text-ink-muted">
            Review items that have been marked as delivered in your orders.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-info-200 bg-info-50 p-4 text-xs text-info-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            The backend does not currently provide a dedicated <code>GET /api/reviews/mine</code>{' '}
            endpoint. Below are all delivered products from your order history — open any product to
            write, update, or delete your verified review.
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        ) : isError ? (
          <ErrorState title="Could not load orders" error={error} onRetry={() => refetch()} />
        ) : deliveredProducts.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {deliveredProducts.map((p) => (
              <Card key={p.productId} className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold text-navy-900">
                    {p.productName}
                  </p>
                  <p className="text-xs text-ink-muted">Sold by {p.storeName}</p>
                </div>
                <Link to={productDetailPath(p.productId)}>
                  <Button variant="outline" size="sm" leftIcon={<Star className="h-3.5 w-3.5" />}>
                    Review
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Star}
            title="No delivered products eligible yet"
            description="Reviews unlock automatically once a seller marks your shipment as DELIVERED."
            action={
              <Link to={ROUTES.CUSTOMER.ORDERS}>
                <Button variant="outline" size="sm">
                  Check My Orders
                </Button>
              </Link>
            }
          />
        )}
      </div>
    </PageTransition>
  );
}
