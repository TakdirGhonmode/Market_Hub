import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { ProductArtwork, getProductImageUrl } from '@/components/common/ProductArtwork';
import { ProductCard } from '@/components/common/ProductCard';
import { ErrorState } from '@/components/common/ErrorState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  Badge,
  Button,
  Card,
  ProductCardSkeleton,
  RatingStars,
  Skeleton,
  Textarea,
} from '@/components/ui';
import { useCategories, useProduct, useProductReviews, useProducts } from '@/hooks/useCatalog';
import { useAddToCart } from '@/hooks/useCart';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { reviewApi } from '@/services';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/formatCurrency';
import { ApiError } from '@/utils/problemDetail';
import type { ReviewView } from '@/types/api';

export function ProductDetailPage() {
  const { id } = useParams();
  const productId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const user = useAuthStore((s) => s.user);
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: product, isLoading, isError, error, refetch } = useProduct(productId);
  const { data: categories } = useCategories();
  const { data: reviews, isLoading: reviewsLoading } = useProductReviews(productId);
  const { data: sameCategoryPage, isLoading: relatedLoading } = useProducts(
    { categoryId: product?.categoryId, size: 12, sortBy: 'createdAt', direction: 'desc' },
    Boolean(product?.categoryId),
  );
  const { data: allProductsPage } = useProducts(
    { size: 12, sortBy: 'createdAt', direction: 'desc' },
    Boolean(product?.id),
  );
  const addToCart = useAddToCart();

  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [editingReview, setEditingReview] = useState<ReviewView | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReviewView | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
    setEditingReview(null);
    setReviewComment('');
    setReviewRating(5);
    setReviewError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId]);

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    categories?.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const categoryName = useMemo(
    () => (product ? categoryMap.get(product.categoryId) : undefined),
    [categoryMap, product],
  );

  const sameCategoryRelated = useMemo(
    () => (sameCategoryPage?.items ?? []).filter((p) => p.active && p.id !== product?.id),
    [sameCategoryPage, product?.id],
  );

  const additionalAvailable = useMemo(() => {
    if (!product || sameCategoryRelated.length >= 4) return [];
    const seen = new Set<number>([product.id, ...sameCategoryRelated.map((p) => p.id)]);
    return (allProductsPage?.items ?? [])
      .filter((p) => p.active && !seen.has(p.id))
      .slice(0, Math.max(0, 4 - sameCategoryRelated.length));
  }, [allProductsPage, product, sameCategoryRelated]);

  const hasProductImage = Boolean(getProductImageUrl(product?.sku));

  const avgRating = useMemo(() => {
    if (!reviews || reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const distribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews?.forEach((r) => {
      if (r.rating >= 1 && r.rating <= 5) counts[r.rating - 1] += 1;
    });
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star - 1],
      pct: reviews?.length ? Math.round((counts[star - 1] / reviews.length) * 100) : 0,
    }));
  }, [reviews]);

  const createReview = useMutation({
    mutationFn: () =>
      reviewApi.create({ productId, rating: reviewRating, comment: reviewComment.trim() || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reviews(productId) });
      setReviewComment('');
      setReviewRating(5);
      setReviewError(null);
      pushToast({ variant: 'success', title: 'Review published' });
    },
    onError: (err) => {
      setReviewError(err instanceof ApiError ? err.message : 'Unable to submit review.');
    },
  });

  const updateReview = useMutation({
    mutationFn: () =>
      reviewApi.update(editingReview!.id, {
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reviews(productId) });
      setEditingReview(null);
      setReviewComment('');
      setReviewRating(5);
      setReviewError(null);
      pushToast({ variant: 'success', title: 'Review updated' });
    },
    onError: (err) => {
      setReviewError(err instanceof ApiError ? err.message : 'Unable to update review.');
    },
  });

  const deleteReview = useMutation({
    mutationFn: (reviewId: number) => reviewApi.remove(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reviews(productId) });
      setDeleteTarget(null);
      pushToast({ variant: 'info', title: 'Review deleted' });
    },
    onError: (err) => {
      setDeleteTarget(null);
      pushToast({
        variant: 'error',
        title: 'Could not delete review',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  const handleAddToCart = () => {
    if (!user) {
      navigate(ROUTES.LOGIN, { state: { from: `/products/${productId}` } });
      return;
    }
    if (user.role !== 'CUSTOMER') return;
    addToCart.mutate(
      { productId, quantity },
      {
        onSuccess: () => {
          setJustAdded(true);
          window.setTimeout(() => setJustAdded(false), 1800);
        },
      },
    );
  };

  if (isLoading) {
    return (
      <div className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <Skeleton className="aspect-[4/3] rounded-2xl lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container-page py-16">
        <ErrorState
          title="Product not found"
          error={error}
          onRetry={() => refetch()}
        />
        <div className="mt-6 text-center">
          <Link to={ROUTES.PRODUCTS}>
            <Button variant="outline">Back to Catalog</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="container-page py-8 sm:py-12">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-ink-muted">
          <Link
            to={ROUTES.PRODUCTS}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Products
          </Link>
          {categoryName && (
            <>
              <span>/</span>
              <Link
                to={`${ROUTES.PRODUCTS}?categoryId=${product.categoryId}`}
                className="hover:text-navy-900"
              >
                {categoryName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="truncate text-navy-900">{product.name}</span>
        </div>

        {/* Main Split */}
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="group overflow-hidden rounded-3xl border border-border bg-surface p-3 shadow-xs">
              <ProductArtwork
                name={product.name}
                sku={product.sku}
                categoryLabel={categoryName}
                seed={product.id}
                size="lg"
                className="rounded-2xl"
              />
            </div>
            {!hasProductImage && (
              <p className="mt-3 text-center text-[11px] text-ink-muted">
                Editorial visual preview — no studio photo uploaded for this SKU yet.
              </p>
            )}
          </div>

          <div className="flex flex-col space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {categoryName && <Badge tone="accent">{categoryName}</Badge>}
                <Badge tone="neutral">SKU: {product.sku}</Badge>
              </div>

              <h1 className="font-display text-3xl leading-tight font-extrabold text-navy-900 sm:text-4xl">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink-secondary">
                  <Store className="h-4 w-4 text-accent-600" />
                  {product.storeName}
                </span>
                {reviews && reviews.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <RatingStars value={avgRating} size="sm" showValue />
                    <span className="text-xs text-ink-muted">
                      ({reviews.length} review{reviews.length === 1 ? '' : 's'})
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="border-y border-border py-5">
              <p className="font-display text-3xl font-extrabold text-navy-900 tabular-nums">
                {formatCurrency(product.price)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Exact stock availability is verified server-side when adding to your cart.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xs font-bold tracking-widest text-ink-muted uppercase">
                Description
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {product.description || 'No additional description provided by the seller.'}
              </p>
            </div>

            {/* Role-Aware Action */}
            {!user || user.role === 'CUSTOMER' ? (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex h-12 items-center rounded-xl border border-border-strong bg-surface">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-navy-900 transition-colors hover:bg-surface-subtle"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-navy-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(1000, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-navy-900 transition-colors hover:bg-surface-subtle"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  size="lg"
                  className={`flex-1 sm:flex-none sm:min-w-52 ${
                    justAdded ? 'bg-success-600 hover:bg-success-700 border-success-600' : ''
                  }`}
                  isLoading={addToCart.isPending}
                  onClick={handleAddToCart}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {justAdded ? (
                      <motion.span
                        key="added"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check className="h-4 w-4" />
                        Added to Cart
                      </motion.span>
                    ) : (
                      <motion.span
                        key="add"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center gap-2"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        {user ? 'Add to Cart' : 'Sign in to Purchase'}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </div>
            ) : (
              <Card padding="sm" className="bg-surface-subtle">
                <p className="text-xs leading-relaxed text-ink-secondary">
                  Signed in as <strong>{user.role}</strong>. Shopping carts and checkout are
                  available strictly to customer accounts.
                </p>
              </Card>
            )}

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5 text-xs">
                <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-accent-600" />
                <span className="font-medium text-ink-secondary">
                  Verified seller &amp; protected checkout
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5 text-xs">
                <Truck className="h-4.5 w-4.5 shrink-0 text-accent-600" />
                <span className="font-medium text-ink-secondary">
                  Tracked dispatch directly from vendor
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RELATED AVAILABLE PRODUCTS SECTION */}
        {(relatedLoading || sameCategoryRelated.length > 0 || additionalAvailable.length > 0) && (
          <section className="mt-16 border-t border-border pt-12">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] text-accent-600 uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {categoryName ? `Available in ${categoryName}` : 'Explore More'}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold text-navy-900">
                  Related Available Products
                </h2>
              </div>

              <Link
                to={
                  categoryName
                    ? `${ROUTES.PRODUCTS}?categoryId=${product.categoryId}`
                    : ROUTES.PRODUCTS
                }
              >
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  {categoryName ? `All ${categoryName}` : 'View Full Catalog'}
                </Button>
              </Link>
            </div>

            {relatedLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : (
              <div className="space-y-10">
                {sameCategoryRelated.length > 0 && (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {sameCategoryRelated.slice(0, 4).map((related) => (
                      <ProductCard
                        key={related.id}
                        product={related}
                        categoryName={categoryMap.get(related.categoryId)}
                      />
                    ))}
                  </div>
                )}

                {additionalAvailable.length > 0 && (
                  <div className="space-y-5">
                    {sameCategoryRelated.length > 0 && (
                      <h3 className="font-display text-sm font-bold tracking-widest text-ink-muted uppercase">
                        More Available on MarketHub
                      </h3>
                    )}
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {additionalAvailable.map((related) => (
                        <ProductCard
                          key={related.id}
                          product={related}
                          categoryName={categoryMap.get(related.categoryId)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* REVIEWS SECTION */}
        <section className="mt-16 border-t border-border pt-12">
          <div className="mb-8 flex items-center gap-2.5">
            <MessageSquare className="h-5 w-5 text-accent-600" />
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Verified Customer Reviews
            </h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Rating Breakdown + Form */}
            <div className="space-y-6 lg:col-span-4">
              <Card>
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-4xl font-extrabold text-navy-900 tabular-nums">
                    {reviews && reviews.length > 0 ? avgRating.toFixed(1) : '—'}
                  </span>
                  <div className="space-y-1">
                    <RatingStars value={avgRating} size="sm" />
                    <p className="text-xs text-ink-muted">
                      Based on {reviews?.length ?? 0} verified review
                      {(reviews?.length ?? 0) === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  {distribution.map((row) => (
                    <div key={row.star} className="flex items-center gap-2.5 text-xs">
                      <span className="w-6 font-semibold text-ink-secondary tabular-nums">
                        {row.star}&#9733;
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${row.pct}%` }}
                          transition={{ duration: 0.6 }}
                          className="h-full rounded-full bg-accent-500"
                        />
                      </div>
                      <span className="w-8 text-right text-ink-muted tabular-nums">
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {user?.role === 'CUSTOMER' && (
                <Card className="space-y-4">
                  <h3 className="font-display text-base font-bold text-navy-900">
                    {editingReview ? 'Edit Your Review' : 'Write a Review'}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Only customers with a <strong>DELIVERED</strong> order for this product can
                    submit a review.
                  </p>
                  <div className="space-y-1.5">
                    <span className="block text-xs font-semibold tracking-wide text-ink-secondary uppercase">
                      Rating
                    </span>
                    <RatingStars
                      value={reviewRating}
                      interactive
                      onChange={setReviewRating}
                      size="lg"
                    />
                  </div>
                  <Textarea
                    label="Comment"
                    rows={3}
                    maxLength={1000}
                    placeholder="Share your honest experience with this product..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                  {reviewError && (
                    <p className="rounded-xl border border-danger-200 bg-danger-50 px-3 py-2 text-xs font-medium text-danger-700">
                      {reviewError}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      isLoading={createReview.isPending || updateReview.isPending}
                      onClick={() =>
                        editingReview ? updateReview.mutate() : createReview.mutate()
                      }
                    >
                      {editingReview ? 'Update Review' : 'Submit Review'}
                    </Button>
                    {editingReview && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          setEditingReview(null);
                          setReviewComment('');
                          setReviewRating(5);
                          setReviewError(null);
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </Card>
              )}
            </div>

            {/* Review List */}
            <div className="space-y-4 lg:col-span-8">
              {reviewsLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-28 rounded-2xl" />
                ))
              ) : reviews && reviews.length > 0 ? (
                reviews.map((review) => {
                  const canAdminDelete = user?.role === 'ADMIN';
                  const mayOwnByName =
                    user?.role === 'CUSTOMER' &&
                    review.customerName.trim().toLowerCase() === user.name.trim().toLowerCase();

                  return (
                    <Card key={review.id} className="space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="font-display text-sm font-bold text-navy-900">
                            {review.customerName}
                          </p>
                          <RatingStars value={review.rating} size="sm" />
                        </div>

                        <div className="flex items-center gap-1.5">
                          {mayOwnByName && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingReview(review);
                                setReviewRating(review.rating);
                                setReviewComment(review.comment ?? '');
                                setReviewError(null);
                              }}
                            >
                              Edit
                            </Button>
                          )}
                          {(canAdminDelete || mayOwnByName) && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(review)}
                              aria-label="Delete review"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-danger-50 hover:text-danger-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {review.comment && (
                        <p className="text-sm leading-relaxed text-ink-secondary">
                          {review.comment}
                        </p>
                      )}
                    </Card>
                  );
                })
              ) : (
                <Card className="py-12 text-center">
                  <p className="font-display text-base font-bold text-navy-900">No reviews yet</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Verified buyers who receive this item can leave the first review.
                  </p>
                </Card>
              )}
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteReview.mutate(deleteTarget.id)}
        title="Delete Review"
        description="This permanently removes the review. Server ownership checks apply."
        confirmLabel="Delete"
        destructive
        isLoading={deleteReview.isPending}
      />
    </PageTransition>
  );
}
