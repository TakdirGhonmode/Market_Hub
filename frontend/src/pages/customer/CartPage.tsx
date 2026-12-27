import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { ConfirmDialog, EmptyState, ErrorState, ProductArtwork } from '@/components/common';
import { Button, Card, Skeleton } from '@/components/ui';
import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from '@/hooks/useCart';
import { productDetailPath, ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/formatCurrency';

export function CartPage() {
  const { data: cart, isLoading, isError, error, refetch } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();
  const [confirmClear, setConfirmClear] = useState(false);

  const hasUnavailable = cart?.items.some((item) => !item.available) ?? false;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return <ErrorState title="Could not load cart" error={error} onRetry={() => refetch()} />;
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">Shopping Cart</h2>
            <p className="text-sm text-ink-muted">
              Items from different sellers will split into separate vendor orders at checkout.
            </p>
          </div>
          {cart && cart.items.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-danger-700 hover:bg-danger-50"
              onClick={() => setConfirmClear(true)}
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            >
              Clear Cart
            </Button>
          )}
        </div>

        {!cart || cart.items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Discover curated products from approved sellers and add them to your bag."
            action={
              <Link to={ROUTES.PRODUCTS}>
                <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Explore Products</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              {hasUnavailable && (
                <div className="flex items-start gap-3 rounded-2xl border border-warning-200 bg-warning-50 p-4 text-xs text-warning-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    One or more items are no longer available for purchase. Please remove them
                    before proceeding to checkout.
                  </p>
                </div>
              )}

              <AnimatePresence initial={false}>
                {cart.items.map((item) => (
                  <motion.div
                    key={item.productId}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.28 }}
                  >
                    <Card padding="sm" className="flex flex-wrap items-center gap-4 sm:p-5">
                      <Link to={productDetailPath(item.productId)} className="shrink-0">
                        <ProductArtwork name={item.name} seed={item.productId} size="sm" />
                      </Link>

                      <div className="min-w-40 flex-1 space-y-1">
                        <Link
                          to={productDetailPath(item.productId)}
                          className="font-display text-base font-bold text-navy-900 hover:text-accent-700"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-ink-muted tabular-nums">
                          Unit price: {formatCurrency(item.unitPrice)}
                        </p>
                        {!item.available && (
                          <span className="inline-block rounded-full bg-danger-50 px-2 py-0.5 text-[11px] font-semibold text-danger-700">
                            Unavailable
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="inline-flex h-9 items-center rounded-xl border border-border-strong bg-surface">
                          <button
                            type="button"
                            disabled={item.quantity <= 1 || updateItem.isPending}
                            onClick={() =>
                              updateItem.mutate({
                                productId: item.productId,
                                quantity: item.quantity - 1,
                              })
                            }
                            aria-label="Decrease quantity"
                            className="flex h-full w-8 cursor-pointer items-center justify-center text-navy-900 hover:bg-surface-subtle disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-navy-900 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={updateItem.isPending || !item.available}
                            onClick={() =>
                              updateItem.mutate({
                                productId: item.productId,
                                quantity: item.quantity + 1,
                              })
                            }
                            aria-label="Increase quantity"
                            className="flex h-full w-8 cursor-pointer items-center justify-center text-navy-900 hover:bg-surface-subtle disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="min-w-24 text-right font-display text-base font-extrabold text-navy-900 tabular-nums">
                          {formatCurrency(item.lineTotal)}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeItem.mutate(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-danger-50 hover:text-danger-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4">
              <Card className="sticky top-24 space-y-5">
                <h3 className="font-display text-lg font-bold text-navy-900">Order Summary</h3>
                <div className="space-y-2.5 border-y border-border py-4 text-sm">
                  <div className="flex items-center justify-between text-ink-secondary">
                    <span>Items ({cart.items.reduce((s, i) => s + i.quantity, 0)})</span>
                    <span className="font-semibold tabular-nums">{formatCurrency(cart.total)}</span>
                  </div>
                  <div className="flex items-center justify-between text-ink-secondary">
                    <span>Shipping</span>
                    <span className="text-xs font-semibold text-success-700">Included</span>
                  </div>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-sm font-bold text-navy-900">Total Due</span>
                  <span className="font-display text-2xl font-extrabold text-navy-900 tabular-nums">
                    {formatCurrency(cart.total)}
                  </span>
                </div>
                <Link to={ROUTES.CUSTOMER.CHECKOUT} className="block">
                  <Button
                    size="lg"
                    className="w-full"
                    disabled={hasUnavailable}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Proceed to Checkout
                  </Button>
                </Link>
              </Card>
            </aside>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          clearCart.mutate();
          setConfirmClear(false);
        }}
        title="Clear Shopping Cart"
        description="This removes every item from your cart."
        confirmLabel="Clear Cart"
        destructive
        isLoading={clearCart.isPending}
      />
    </PageTransition>
  );
}
