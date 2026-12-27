import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { EmptyState, OrderStatusBadge, PaymentStatusBadge } from '@/components/common';
import { Button, Card, Textarea } from '@/components/ui';
import { useCart } from '@/hooks/useCart';
import { orderApi } from '@/services';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { orderDetailPath, ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/formatCurrency';
import { ApiError } from '@/utils/problemDetail';
import type { OrderView, PaymentMethod, PaymentView } from '@/types/api';
import { EASE_PREMIUM } from '@/components/animations/motion';

type Step = 'shipping' | 'payment' | 'confirmation';

export function CheckoutPage() {
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useCart();

  const [step, setStep] = useState<Step>('shipping');
  const [address, setAddress] = useState('');
  const [addressError, setAddressError] = useState<string | null>(null);

  const [placedOrder, setPlacedOrder] = useState<OrderView | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [simulateSuccess, setSimulateSuccess] = useState(true);
  const [paymentResult, setPaymentResult] = useState<PaymentView | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const checkoutMutation = useMutation({
    mutationFn: () => orderApi.checkout({ shippingAddress: address.trim() }),
    onSuccess: (order) => {
      setPlacedOrder(order);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cart });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders });
      setStep('payment');
    },
    onError: (err) => {
      setAddressError(err instanceof ApiError ? err.message : 'Checkout failed.');
    },
  });

  const payMutation = useMutation({
    mutationFn: () =>
      orderApi.pay({
        orderId: placedOrder!.id,
        method,
        success: simulateSuccess,
      }),
    onSuccess: (payment) => {
      setPaymentResult(payment);
      setPaymentError(null);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.orders });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.payment(placedOrder!.id) });
      if (payment.status === 'PAID') {
        setStep('confirmation');
      }
    },
    onError: (err) => {
      setPaymentError(err instanceof ApiError ? err.message : 'Payment simulation failed.');
    },
  });

  if (!isLoading && (!cart || cart.items.length === 0) && !placedOrder) {
    return (
      <EmptyState
        icon={MapPin}
        title="Your cart is empty"
        description="Add items to your cart before starting checkout."
        action={
          <Link to={ROUTES.PRODUCTS}>
            <Button>Browse Products</Button>
          </Link>
        }
      />
    );
  }

  const steps: Array<{ id: Step; label: string }> = [
    { id: 'shipping', label: '1. Shipping' },
    { id: 'payment', label: '2. Payment' },
    { id: 'confirmation', label: '3. Confirmation' },
  ];

  const currentIdx = steps.findIndex((s) => s.id === step);

  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl space-y-8">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Checkout</h2>
          <p className="text-sm text-ink-muted">
            Transactional multi-vendor order creation with simulated CARD/UPI payment.
          </p>
        </div>

        {/* Animated Step Bar */}
        <div className="grid grid-cols-3 gap-2">
          {steps.map((s, idx) => {
            const active = idx === currentIdx;
            const done = idx < currentIdx;
            return (
              <div
                key={s.id}
                className={`rounded-xl border px-4 py-3 text-center text-xs font-bold transition-colors ${
                  done
                    ? 'border-success-200 bg-success-50 text-success-700'
                    : active
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-border bg-surface text-ink-muted'
                }`}
              >
                {s.label}
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {step === 'shipping' && (
            <motion.div
              key="shipping"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <Card className="space-y-5 lg:col-span-7">
                <h3 className="font-display text-lg font-bold text-navy-900">Shipping Address</h3>
                <Textarea
                  label="Full Delivery Address"
                  rows={4}
                  maxLength={500}
                  placeholder="House/Flat No., Street, Landmark, City, State, PIN code"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  error={addressError ?? undefined}
                  hint={`${address.length} / 500 characters`}
                />
                <Button
                  size="lg"
                  className="w-full"
                  isLoading={checkoutMutation.isPending}
                  onClick={() => {
                    if (!address.trim()) {
                      setAddressError('Please enter a delivery address.');
                      return;
                    }
                    setAddressError(null);
                    checkoutMutation.mutate();
                  }}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Place Order &amp; Reserve Stock
                </Button>
              </Card>

              <Card className="space-y-4 lg:col-span-5">
                <h3 className="font-display text-base font-bold text-navy-900">Cart Snapshot</h3>
                <div className="divide-y divide-border">
                  {cart?.items.map((item) => (
                    <div key={item.productId} className="flex justify-between gap-3 py-2.5 text-sm">
                      <span className="truncate text-ink-secondary">
                        {item.name} &times; {item.quantity}
                      </span>
                      <span className="shrink-0 font-semibold text-navy-900 tabular-nums">
                        {formatCurrency(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-baseline justify-between border-t border-border pt-3">
                  <span className="font-semibold text-navy-900">Total</span>
                  <span className="font-display text-xl font-extrabold text-navy-900 tabular-nums">
                    {formatCurrency(cart?.total ?? 0)}
                  </span>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'payment' && placedOrder && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="space-y-6"
            >
              <Card className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-semibold text-success-700">
                      Order #{placedOrder.id} created &middot; Stock reserved
                    </p>
                    <h3 className="font-display text-xl font-bold text-navy-900">
                      Complete Simulated Payment
                    </h3>
                  </div>
                  <span className="font-display text-2xl font-extrabold text-navy-900 tabular-nums">
                    {formatCurrency(placedOrder.total)}
                  </span>
                </div>

                {/* Method Selection */}
                <div className="space-y-2">
                  <p className="text-xs font-bold tracking-wider text-ink-muted uppercase">
                    Payment Method
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(['UPI', 'CARD'] as PaymentMethod[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMethod(m)}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                          method === m
                            ? 'border-navy-900 bg-navy-50 ring-2 ring-navy-900/10'
                            : 'border-border bg-surface hover:border-navy-300'
                        }`}
                      >
                        {m === 'UPI' ? (
                          <Smartphone className="h-5 w-5 text-navy-900" />
                        ) : (
                          <CreditCard className="h-5 w-5 text-navy-900" />
                        )}
                        <div>
                          <p className="font-display text-sm font-bold text-navy-900">{m}</p>
                          <p className="text-xs text-ink-muted">Simulated backend payment</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Outcome Simulator (explicitly mirrors backend PayRequest.success) */}
                <div className="rounded-xl border border-border bg-surface-subtle p-4">
                  <p className="text-xs font-bold text-navy-900">Backend Payment Simulation Mode</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Choose whether to simulate a successful payment or a failed attempt (to verify
                    retry behavior).
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={simulateSuccess ? 'primary' : 'outline'}
                      onClick={() => setSimulateSuccess(true)}
                    >
                      Simulate Success
                    </Button>
                    <Button
                      size="sm"
                      variant={!simulateSuccess ? 'danger' : 'outline'}
                      onClick={() => setSimulateSuccess(false)}
                    >
                      Simulate Failure
                    </Button>
                  </div>
                </div>

                {paymentResult?.status === 'FAILED' && (
                  <div className="flex items-start gap-3 rounded-xl border border-danger-200 bg-danger-50 p-4 text-xs text-danger-700">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-bold">Payment marked FAILED</p>
                      <p className="mt-0.5">
                        Reference: <code className="font-mono">{paymentResult.reference}</code>. You
                        can retry payment right now.
                      </p>
                    </div>
                  </div>
                )}

                {paymentError && (
                  <p className="rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-700">
                    {paymentError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link
                    to={orderDetailPath(placedOrder.id)}
                    className="text-xs font-semibold text-ink-muted hover:text-navy-900"
                  >
                    Pay later from Order Details &rarr;
                  </Link>
                  <Button
                    size="lg"
                    isLoading={payMutation.isPending}
                    onClick={() => payMutation.mutate()}
                    leftIcon={<ShieldCheck className="h-4 w-4" />}
                  >
                    {simulateSuccess ? 'Pay Now' : 'Attempt Failing Payment'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 'confirmation' && placedOrder && (
            <motion.div
              key="confirmation"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: EASE_PREMIUM }}
            >
              <Card padding="lg" className="space-y-6 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.1 }}
                  className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-success-50 text-success-600 ring-8 ring-success-50/50"
                >
                  <CheckCircle2 className="h-9 w-9" />
                </motion.div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl font-extrabold text-navy-900">
                    Order Confirmed!
                  </h3>
                  <p className="text-sm text-ink-muted">
                    Order #{placedOrder.id} has been paid and split across{' '}
                    {placedOrder.sellerOrders.length} vendor package
                    {placedOrder.sellerOrders.length === 1 ? '' : 's'}.
                  </p>
                </div>

                {paymentResult && (
                  <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-3 rounded-xl border border-border bg-surface-subtle px-4 py-3 text-xs">
                    <PaymentStatusBadge status={paymentResult.status} />
                    <span className="font-mono text-ink-secondary">{paymentResult.reference}</span>
                    <span className="font-bold text-navy-900 tabular-nums">
                      {formatCurrency(paymentResult.amount)}
                    </span>
                  </div>
                )}

                <div className="space-y-2 text-left">
                  {placedOrder.sellerOrders.map((so) => (
                    <div
                      key={so.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-display font-bold text-navy-900">{so.storeName}</p>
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

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link to={orderDetailPath(placedOrder.id)}>
                    <Button>View Order Details</Button>
                  </Link>
                  <Link to={ROUTES.PRODUCTS}>
                    <Button variant="outline">Continue Shopping</Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
