import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Plus, ShoppingCart, Trash2, Truck } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { ConfirmDialog, EmptyState, ErrorState, OrderStatusBadge } from '@/components/common';
import { Badge, Button, Card, Input, Modal, Skeleton, Tabs } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { orderApi } from '@/services';
import { useUiStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';
import { ApiError } from '@/utils/problemDetail';
import type { OrderStatus, SellerOrderView } from '@/types/api';
import { SellerStatusBanner } from './SellerStatusBanner';

type Filter = 'ALL' | OrderStatus;

function SellerOrderCard({
  so,
  canMutate,
  onDispatch,
  onCancel,
}: {
  so: SellerOrderView;
  canMutate: boolean;
  onDispatch: (so: SellerOrderView) => void;
  onCancel: (so: SellerOrderView) => void;
}) {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: shipment } = useQuery({
    queryKey: QUERY_KEYS.shipment(so.id),
    queryFn: () => orderApi.getShipment(so.id),
    enabled: so.status === 'DISPATCHED' || so.status === 'DELIVERED',
    retry: false,
  });

  const deliverMutation = useMutation({
    mutationFn: (shipmentId: number) => orderApi.deliver(shipmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sellerOrders });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.shipment(so.id) });
      pushToast({ variant: 'success', title: 'Shipment marked delivered' });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Could not mark delivered',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div>
          <p className="font-display text-base font-bold text-navy-900">
            Seller Order #{so.id}{' '}
            <span className="text-xs font-normal text-ink-muted">(Order #{so.orderId})</span>
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">{so.shippingAddress}</p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={so.status} />
          <span className="font-display text-lg font-extrabold text-navy-900 tabular-nums">
            {formatCurrency(so.subtotal)}
          </span>
        </div>
      </div>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface-subtle/50 px-4">
        {so.items.map((item) => (
          <div key={item.productId} className="flex justify-between gap-3 py-2.5 text-sm">
            <span className="text-ink-secondary">
              {item.productName} &times; {item.quantity}
            </span>
            <span className="font-semibold text-navy-900 tabular-nums">
              {formatCurrency(item.lineTotal)}
            </span>
          </div>
        ))}
      </div>

      {shipment && (
        <div className="rounded-xl border border-border bg-surface p-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-bold text-navy-900">
            <Truck className="h-4 w-4 text-accent-600" />
            <span>{shipment.carrier}</span>
            {shipment.deliveredAt && (
              <Badge tone="success">Delivered {formatDateTime(shipment.deliveredAt)}</Badge>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {shipment.trackingNumbers.map((tn) => (
              <span
                key={tn}
                className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[11px] font-semibold"
              >
                {tn}
              </span>
            ))}
          </div>
        </div>
      )}

      {canMutate && (
        <div className="flex flex-wrap justify-end gap-2">
          {so.status === 'PLACED' && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="text-danger-700 hover:bg-danger-50"
                onClick={() => onCancel(so)}
              >
                Cancel Order
              </Button>
              <Button
                size="sm"
                leftIcon={<Truck className="h-3.5 w-3.5" />}
                onClick={() => onDispatch(so)}
              >
                Dispatch Shipment
              </Button>
            </>
          )}
          {so.status === 'DISPATCHED' && shipment && (
            <Button
              variant="accent"
              size="sm"
              isLoading={deliverMutation.isPending}
              onClick={() => deliverMutation.mutate(shipment.id)}
              leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
            >
              Mark Delivered
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

export function SellerOrdersPage() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const sellerProfile = useAuthStore((s) => s.sellerProfile);
  const canMutate = sellerProfile?.status === 'APPROVED';

  const [filter, setFilter] = useState<Filter>('ALL');
  const [dispatchTarget, setDispatchTarget] = useState<SellerOrderView | null>(null);
  const [cancelTarget, setCancelTarget] = useState<SellerOrderView | null>(null);
  const [carrier, setCarrier] = useState('');
  const [trackingList, setTrackingList] = useState<string[]>(['']);
  const [dispatchError, setDispatchError] = useState<string | null>(null);

  const { data: orders, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.sellerOrders,
    queryFn: orderApi.sellerOrders,
  });

  const filtered = useMemo(() => {
    if (!orders) return [];
    if (filter === 'ALL') return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const dispatchMutation = useMutation({
    mutationFn: () =>
      orderApi.dispatch({
        sellerOrderId: dispatchTarget!.id,
        carrier: carrier.trim(),
        trackingNumbers: trackingList.map((t) => t.trim()).filter(Boolean),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sellerOrders });
      setDispatchTarget(null);
      setCarrier('');
      setTrackingList(['']);
      setDispatchError(null);
      pushToast({ variant: 'success', title: 'Shipment dispatched' });
    },
    onError: (err) => {
      setDispatchError(err instanceof ApiError ? err.message : 'Could not dispatch shipment.');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => orderApi.cancelSellerOrder(id),
    onSuccess: () => {
      setCancelTarget(null);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sellerOrders });
      pushToast({ variant: 'info', title: 'Order cancelled and stock restored' });
    },
    onError: (err) => {
      setCancelTarget(null);
      pushToast({
        variant: 'error',
        title: 'Cancellation failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        <SellerStatusBanner />

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Order Fulfillment
            </h2>
            <p className="text-sm text-ink-muted">
              Dispatch paid orders with one or more tracking numbers and mark deliveries complete.
            </p>
          </div>
          <Tabs<Filter>
            layoutGroupId="seller-orders-filter"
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
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState title="Could not load seller orders" error={error} onRetry={() => refetch()} />
        ) : filtered.length > 0 ? (
          <div className="space-y-4">
            {filtered.map((so) => (
              <SellerOrderCard
                key={so.id}
                so={so}
                canMutate={canMutate}
                onDispatch={(target) => {
                  setDispatchError(null);
                  setDispatchTarget(target);
                }}
                onCancel={setCancelTarget}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ShoppingCart}
            title="No seller orders in this status"
            description="Orders placed by customers containing your products will appear here."
          />
        )}
      </div>

      {/* Dispatch Modal */}
      <Modal
        open={Boolean(dispatchTarget)}
        onClose={() => setDispatchTarget(null)}
        title={`Dispatch Seller Order #${dispatchTarget?.id ?? ''}`}
        description="Note: the parent customer order must be PAID before dispatching."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setDispatchTarget(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              isLoading={dispatchMutation.isPending}
              onClick={() => {
                const cleaned = trackingList.map((t) => t.trim()).filter(Boolean);
                if (!carrier.trim()) {
                  setDispatchError('Carrier name is required.');
                  return;
                }
                if (cleaned.length === 0) {
                  setDispatchError('Provide at least one tracking number.');
                  return;
                }
                setDispatchError(null);
                dispatchMutation.mutate();
              }}
            >
              Confirm Dispatch
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Carrier"
            placeholder="e.g., BlueDart, Delhivery"
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
            maxLength={100}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wide text-ink-secondary uppercase">
                Tracking Numbers
              </span>
              {trackingList.length < 20 && (
                <button
                  type="button"
                  onClick={() => setTrackingList((list) => [...list, ''])}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-navy-900 hover:text-accent-600"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Package
                </button>
              )}
            </div>
            {trackingList.map((val, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  placeholder={`Package ${idx + 1} tracking number`}
                  value={val}
                  onChange={(e) =>
                    setTrackingList((list) =>
                      list.map((item, i) => (i === idx ? e.target.value : item)),
                    )
                  }
                  maxLength={80}
                />
                {trackingList.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setTrackingList((list) => list.filter((_, i) => i !== idx))}
                    aria-label="Remove tracking number"
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-ink-muted hover:bg-danger-50 hover:text-danger-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {dispatchError && (
            <p className="rounded-xl border border-danger-200 bg-danger-50 px-3 py-2 text-xs font-medium text-danger-700">
              {dispatchError}
            </p>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelMutation.mutate(cancelTarget.id)}
        title={`Cancel Seller Order #${cancelTarget?.id ?? ''}?`}
        description="Restores inventory automatically and refunds the subtotal if the order is paid."
        confirmLabel="Cancel Order"
        destructive
        isLoading={cancelMutation.isPending}
      />
    </PageTransition>
  );
}
