import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Eye, ShoppingBag, Truck } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/components/common';
import { Badge, Button, Card, Drawer, Skeleton } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { orderApi } from '@/services';
import { useUiStore } from '@/store/uiStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';
import { ApiError } from '@/utils/problemDetail';
import type { OrderView, SellerOrderView } from '@/types/api';

function AdminSellerOrderRow({
  so,
  onCancel,
}: {
  so: SellerOrderView;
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
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminOrders });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.shipment(so.id) });
      pushToast({ variant: 'success', title: 'Shipment marked delivered' });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Failed to mark delivered',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  return (
    <div className="space-y-3 rounded-xl border border-border bg-surface-subtle/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-display text-sm font-bold text-navy-900">{so.storeName}</p>
          <p className="text-xs text-ink-muted">Vendor Package #{so.id}</p>
        </div>
        <div className="flex items-center gap-2">
          <OrderStatusBadge status={so.status} />
          <span className="font-bold text-navy-900 tabular-nums">
            {formatCurrency(so.subtotal)}
          </span>
        </div>
      </div>

      <div className="divide-y divide-border text-xs">
        {so.items.map((item) => (
          <div key={item.productId} className="flex justify-between py-1.5 text-ink-secondary">
            <span>
              {item.productName} &times; {item.quantity}
            </span>
            <span className="tabular-nums">{formatCurrency(item.lineTotal)}</span>
          </div>
        ))}
      </div>

      {shipment && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
          <Truck className="h-3.5 w-3.5 text-accent-600" />
          <span className="font-semibold text-navy-900">{shipment.carrier}</span>
          {shipment.trackingNumbers.map((t) => (
            <span key={t} className="rounded bg-surface px-1.5 py-0.5 font-mono text-[10px]">
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        {so.status === 'PLACED' && (
          <Button
            variant="outline"
            size="sm"
            className="text-danger-700 hover:bg-danger-50"
            onClick={() => onCancel(so)}
          >
            Cancel Package
          </Button>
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
    </div>
  );
}

export function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const [selectedOrder, setSelectedOrder] = useState<OrderView | null>(null);
  const [cancelTarget, setCancelTarget] = useState<SellerOrderView | null>(null);

  const { data: orders, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.adminOrders,
    queryFn: orderApi.adminOrders,
  });

  const { data: selectedPayment } = useQuery({
    queryKey: QUERY_KEYS.payment(selectedOrder?.id ?? -1),
    queryFn: () => orderApi.getPayment(selectedOrder!.id),
    enabled: Boolean(selectedOrder),
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => orderApi.cancelSellerOrder(id),
    onSuccess: () => {
      setCancelTarget(null);
      setSelectedOrder(null);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminOrders });
      pushToast({ variant: 'info', title: 'Seller order cancelled by admin' });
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
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Order Overview</h2>
          <p className="text-sm text-ink-muted">
            Inspect every platform order, payment reference, and multi-vendor shipment.
          </p>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 rounded-2xl" />
        ) : isError ? (
          <ErrorState title="Could not load orders" error={error} onRetry={() => refetch()} />
        ) : orders && orders.length > 0 ? (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-subtle text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-5 py-3.5">Created</th>
                    <th className="px-5 py-3.5">Packages</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-surface-subtle/60">
                      <td className="px-5 py-4 font-display font-bold text-navy-900">#{o.id}</td>
                      <td className="px-5 py-4 text-xs text-ink-secondary">
                        {formatDateTime(o.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {o.sellerOrders.map((so) => (
                            <OrderStatusBadge key={so.id} status={so.status} />
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-bold text-navy-900 tabular-nums">
                        {formatCurrency(o.total)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(o)}
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <EmptyState
            icon={ShoppingBag}
            title="No orders on platform yet"
            description="Orders placed by customers will appear here in real time."
          />
        )}
      </div>

      <Drawer
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order #${selectedOrder?.id ?? ''}`}
        description={selectedOrder ? formatDateTime(selectedOrder.createdAt) : ''}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-xl border border-border bg-surface-subtle p-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-semibold text-ink-muted">Order Total</p>
                <p className="mt-0.5 font-display text-xl font-extrabold text-navy-900 tabular-nums">
                  {formatCurrency(selectedOrder.total)}
                </p>
              </div>
              <div>
                <p className="font-semibold text-ink-muted">Payment</p>
                <div className="mt-1">
                  {selectedPayment ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <PaymentStatusBadge status={selectedPayment.status} />
                      <span className="font-mono text-[10px]">{selectedPayment.method}</span>
                    </div>
                  ) : (
                    <Badge tone="warning">Unpaid</Badge>
                  )}
                </div>
              </div>
              <div className="sm:col-span-2">
                <p className="font-semibold text-ink-muted">Shipping Address</p>
                <p className="mt-0.5 text-ink-secondary">{selectedOrder.shippingAddress}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-display text-sm font-bold text-navy-900">Vendor Packages</h4>
              {selectedOrder.sellerOrders.map((so) => (
                <AdminSellerOrderRow key={so.id} so={so} onCancel={setCancelTarget} />
              ))}
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelMutation.mutate(cancelTarget.id)}
        title={`Cancel package #${cancelTarget?.id ?? ''}?`}
        description="Restores inventory and refunds if paid."
        confirmLabel="Cancel Package"
        destructive
        isLoading={cancelMutation.isPending}
      />
    </PageTransition>
  );
}
