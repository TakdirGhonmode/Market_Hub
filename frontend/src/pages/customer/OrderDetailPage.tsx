import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  Smartphone,
  Star,
  Truck,
} from 'lucide-react';
import { PageTransition } from '@/components/animations';
import {
  ConfirmDialog,
  ErrorState,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/components/common';
import { Badge, Button, Card, Skeleton } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { productDetailPath, ROUTES } from '@/constants/routes';
import { orderApi } from '@/services';
import { useUiStore } from '@/store/uiStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';
import { ApiError } from '@/utils/problemDetail';
import type { OrderStatus, PaymentMethod, SellerOrderView } from '@/types/api';

function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'CANCELLED') {
    return (
      <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-2.5 text-xs font-semibold text-danger-700">
        This vendor package was cancelled. Inventory was restored automatically.
      </div>
    );
  }
  const steps: OrderStatus[] = ['PLACED', 'DISPATCHED', 'DELIVERED'];
  const activeIdx = steps.indexOf(status);
  const pct = activeIdx === 0 ? 15 : activeIdx === 1 ? 58 : 100;

  return (
    <div className="space-y-2">
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7 }}
          className="h-full rounded-full bg-gradient-to-r from-navy-900 to-accent-500"
        />
      </div>
      <div className="flex justify-between text-[11px] font-semibold">
        {steps.map((s, idx) => (
          <span key={s} className={idx <= activeIdx ? 'text-navy-900' : 'text-ink-subtle'}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

function SellerOrderPackageCard({
  sellerOrder,
  onRequestCancel,
}: {
  sellerOrder: SellerOrderView;
  onRequestCancel: (so: SellerOrderView) => void;
}) {
  const { data: shipment } = useQuery({
    queryKey: QUERY_KEYS.shipment(sellerOrder.id),
    queryFn: () => orderApi.getShipment(sellerOrder.id),
    enabled: sellerOrder.status === 'DISPATCHED' || sellerOrder.status === 'DELIVERED',
    retry: false,
  });

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="font-display text-base font-bold text-navy-900">{sellerOrder.storeName}</p>
          <p className="text-xs text-ink-muted">Vendor Package #{sellerOrder.id}</p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={sellerOrder.status} />
          <span className="font-display text-lg font-extrabold text-navy-900 tabular-nums">
            {formatCurrency(sellerOrder.subtotal)}
          </span>
        </div>
      </div>

      <OrderProgress status={sellerOrder.status} />

      <div className="divide-y divide-border rounded-xl border border-border bg-surface-subtle/50 px-4">
        {sellerOrder.items.map((item) => (
          <div key={item.productId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <div className="min-w-0">
              <Link
                to={productDetailPath(item.productId)}
                className="font-semibold text-navy-900 hover:text-accent-700"
              >
                {item.productName}
              </Link>
              <p className="text-xs text-ink-muted tabular-nums">
                {formatCurrency(item.unitPrice)} &times; {item.quantity}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {sellerOrder.status === 'DELIVERED' && (
                <Link to={productDetailPath(item.productId)}>
                  <Button variant="outline" size="sm" leftIcon={<Star className="h-3.5 w-3.5" />}>
                    Review
                  </Button>
                </Link>
              )}
              <span className="font-bold text-navy-900 tabular-nums">
                {formatCurrency(item.lineTotal)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {shipment && (
        <div className="rounded-xl border border-border bg-surface p-4 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-bold text-navy-900">
            <Truck className="h-4 w-4 text-accent-600" />
            <span>Carrier: {shipment.carrier}</span>
            {shipment.deliveredAt && (
              <Badge tone="success">Delivered {formatDateTime(shipment.deliveredAt)}</Badge>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {shipment.trackingNumbers.map((tn) => (
              <span
                key={tn}
                className="rounded-md bg-surface-muted px-2 py-1 font-mono text-[11px] font-semibold text-navy-900"
              >
                {tn}
              </span>
            ))}
          </div>
        </div>
      )}

      {sellerOrder.status === 'PLACED' && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            className="text-danger-700 hover:border-danger-200 hover:bg-danger-50"
            onClick={() => onRequestCancel(sellerOrder)}
          >
            Cancel Vendor Order
          </Button>
        </div>
      )}
    </Card>
  );
}

export function OrderDetailPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const [cancelTarget, setCancelTarget] = useState<SellerOrderView | null>(null);
  const [retryMethod, setRetryMethod] = useState<PaymentMethod>('UPI');

  const { data: order, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.order(orderId),
    queryFn: () => orderApi.one(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
  });

  const { data: payment } = useQuery({
    queryKey: QUERY_KEYS.payment(orderId),
    queryFn: () => orderApi.getPayment(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: (sellerOrderId: number) => orderApi.cancelSellerOrder(sellerOrderId),
    onSuccess: () => {
      setCancelTarget(null);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.order(orderId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.payment(orderId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders });
      pushToast({ variant: 'info', title: 'Vendor order cancelled' });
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

  const payMutation = useMutation({
    mutationFn: () => orderApi.pay({ orderId, method: retryMethod, success: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.payment(orderId) });
      pushToast({ variant: 'success', title: 'Payment completed' });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Payment failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-60 rounded-2xl" />
      </div>
    );
  }

  if (isError || !order) {
    return <ErrorState title="Order not found" error={error} onRetry={() => refetch()} />;
  }

  const canPay =
    (!payment || payment.status === 'FAILED' || payment.status === 'PENDING') &&
    order.sellerOrders.some((so) => so.status !== 'CANCELLED');

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              to={ROUTES.CUSTOMER.ORDERS}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-navy-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Orders
            </Link>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Order #{order.id}
            </h2>
            <p className="text-xs text-ink-muted">Placed on {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-ink-muted">Order Total</p>
            <p className="font-display text-3xl font-extrabold text-navy-900 tabular-nums">
              {formatCurrency(order.total)}
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-ink-muted uppercase">
              <MapPin className="h-4 w-4 text-accent-600" />
              Shipping Address
            </div>
            <p className="text-sm leading-relaxed text-navy-900">{order.shippingAddress}</p>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-ink-muted uppercase">
                <Package className="h-4 w-4 text-accent-600" />
                Payment Status
              </div>
              {payment ? (
                <PaymentStatusBadge status={payment.status} />
              ) : (
                <Badge tone="warning">Unpaid</Badge>
              )}
            </div>
            {payment ? (
              <div className="space-y-1 text-xs text-ink-secondary">
                <p>
                  Method: <strong className="text-navy-900">{payment.method}</strong> &middot; Ref:{' '}
                  <code className="font-mono">{payment.reference}</code>
                </p>
                <p className="tabular-nums">
                  Paid Amount: <strong className="text-navy-900">{formatCurrency(payment.amount)}</strong>
                  {Number(payment.refundedAmount) > 0 && (
                    <>
                      {' '}&middot; Refunded:{' '}
                      <strong className="text-danger-700">
                        {formatCurrency(payment.refundedAmount)}
                      </strong>
                    </>
                  )}
                </p>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">No payment attempt recorded yet.</p>
            )}

            {canPay && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <button
                  type="button"
                  onClick={() => setRetryMethod('UPI')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    retryMethod === 'UPI' ? 'border-navy-900 bg-navy-50 text-navy-900' : 'border-border'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" /> UPI
                </button>
                <button
                  type="button"
                  onClick={() => setRetryMethod('CARD')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    retryMethod === 'CARD' ? 'border-navy-900 bg-navy-50 text-navy-900' : 'border-border'
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5" /> CARD
                </button>
                <Button
                  size="sm"
                  className="ml-auto"
                  isLoading={payMutation.isPending}
                  onClick={() => payMutation.mutate()}
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                >
                  Complete Payment
                </Button>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-navy-900">
            Vendor Packages ({order.sellerOrders.length})
          </h3>
          {order.sellerOrders.map((so) => (
            <SellerOrderPackageCard
              key={so.id}
              sellerOrder={so}
              onRequestCancel={setCancelTarget}
            />
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelMutation.mutate(cancelTarget.id)}
        title={`Cancel package from ${cancelTarget?.storeName ?? 'seller'}?`}
        description="This cancels only this vendor's PLACED order, restores stock, and refunds its subtotal if already paid."
        confirmLabel="Cancel Order"
        destructive
        isLoading={cancelMutation.isPending}
      />
    </PageTransition>
  );
}
