import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit, Package, Plus, Power } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { ConfirmDialog, EmptyState, ErrorState } from '@/components/common';
import { Badge, Button, Card, Pagination, Skeleton } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { ROUTES, sellerProductEditPath } from '@/constants/routes';
import { useCategories } from '@/hooks/useCatalog';
import { productApi } from '@/services';
import { useUiStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { formatCurrency } from '@/utils/formatCurrency';
import { ApiError } from '@/utils/problemDetail';
import type { ProductView } from '@/types/api';
import { SellerStatusBanner } from './SellerStatusBanner';

export function SellerProductsPage() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const sellerProfile = useAuthStore((s) => s.sellerProfile);
  const isApproved = sellerProfile?.status === 'APPROVED';

  const [page, setPage] = useState(0);
  const [deactivateTarget, setDeactivateTarget] = useState<ProductView | null>(null);
  const { data: categories } = useCategories();

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    categories?.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.myProducts(page, 12),
    queryFn: () => productApi.mine(page, 12),
    enabled: isApproved,
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => productApi.deactivate(id),
    onSuccess: () => {
      setDeactivateTarget(null);
      queryClient.invalidateQueries({ queryKey: ['products', 'mine'] });
      pushToast({ variant: 'info', title: 'Product deactivated' });
    },
    onError: (err) => {
      setDeactivateTarget(null);
      pushToast({
        variant: 'error',
        title: 'Deactivation failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        <SellerStatusBanner />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">My Products</h2>
            <p className="text-sm text-ink-muted">
              Create, update, or deactivate products in your storefront.
            </p>
          </div>
          {isApproved && (
            <Link to={ROUTES.SELLER.PRODUCT_NEW}>
              <Button leftIcon={<Plus className="h-4 w-4" />}>Add Product</Button>
            </Link>
          )}
        </div>

        {!isApproved ? (
          <Card className="py-10 text-center text-sm text-ink-muted">
            Product management unlocks once your seller account is approved.
          </Card>
        ) : isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState title="Could not load products" error={error} onRetry={() => refetch()} />
        ) : data && data.items.length > 0 ? (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-subtle text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">SKU</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((p) => (
                    <tr key={p.id} className="transition-colors hover:bg-surface-subtle/60">
                      <td className="px-5 py-4 font-display font-bold text-navy-900">{p.name}</td>
                      <td className="px-5 py-4 font-mono text-xs text-ink-secondary">{p.sku}</td>
                      <td className="px-5 py-4 text-xs text-ink-secondary">
                        {categoryMap.get(p.categoryId) ?? `#${p.categoryId}`}
                      </td>
                      <td className="px-5 py-4 font-semibold text-navy-900 tabular-nums">
                        {formatCurrency(p.price)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={p.active ? 'success' : 'neutral'} dot>
                          {p.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1.5">
                          <Link to={sellerProductEditPath(p.id)}>
                            <Button variant="outline" size="sm" leftIcon={<Edit className="h-3.5 w-3.5" />}>
                              Edit
                            </Button>
                          </Link>
                          {p.active && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-danger-700 hover:bg-danger-50"
                              onClick={() => setDeactivateTarget(p)}
                              leftIcon={<Power className="h-3.5 w-3.5" />}
                            >
                              Deactivate
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-border px-5 pb-4">
              <Pagination page={data.page} size={data.size} total={data.total} onPageChange={setPage} />
            </div>
          </Card>
        ) : (
          <EmptyState
            icon={Package}
            title="No products listed yet"
            description="Create your first product with an SKU, INR price, and initial stock quantity."
            action={
              <Link to={ROUTES.SELLER.PRODUCT_NEW}>
                <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                  Add First Product
                </Button>
              </Link>
            }
          />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={() => deactivateTarget && deactivateMutation.mutate(deactivateTarget.id)}
        title={`Deactivate "${deactivateTarget?.name}"?`}
        description="Soft-deleting hides this product from shoppers without breaking past orders. You can re-activate it anytime from Edit."
        confirmLabel="Deactivate"
        destructive
        isLoading={deactivateMutation.isPending}
      />
    </PageTransition>
  );
}
