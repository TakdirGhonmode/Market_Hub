import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Package } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { EmptyState, ErrorState } from '@/components/common';
import { Badge, Card, Pagination, Skeleton } from '@/components/ui';
import { useCategories, useProducts } from '@/hooks/useCatalog';
import { productDetailPath } from '@/constants/routes';
import { formatCurrency } from '@/utils/formatCurrency';

export function AdminProductsPage() {
  const [page, setPage] = useState(0);
  const { data: categories } = useCategories();
  const { data, isLoading, isError, error, refetch } = useProducts({
    page,
    size: 15,
    sortBy: 'createdAt',
    direction: 'desc',
  });

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    categories?.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Catalog Overview</h2>
          <p className="text-sm text-ink-muted">
            Read-only view of all active products listed by approved sellers.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-info-200 bg-info-50 p-4 text-xs text-info-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Product creation, editing, and deactivation are strictly owner-scoped to{' '}
            <code>ROLE_SELLER</code> in the backend (no <code>/api/admin/products</code> moderation
            endpoint exists). Suspending a seller hides all of their products automatically.
          </p>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 rounded-2xl" />
        ) : isError ? (
          <ErrorState title="Could not load catalog" error={error} onRetry={() => refetch()} />
        ) : data && data.items.length > 0 ? (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-subtle text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">Seller Store</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">SKU</th>
                    <th className="px-5 py-3.5 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((p) => (
                    <tr key={p.id} className="hover:bg-surface-subtle/60">
                      <td className="px-5 py-4">
                        <Link
                          to={productDetailPath(p.id)}
                          className="font-display font-bold text-navy-900 hover:text-accent-700"
                        >
                          {p.name}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-xs text-ink-secondary">{p.storeName}</td>
                      <td className="px-5 py-4">
                        <Badge tone="neutral">{categoryMap.get(p.categoryId) ?? `#${p.categoryId}`}</Badge>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-ink-muted">{p.sku}</td>
                      <td className="px-5 py-4 text-right font-semibold text-navy-900 tabular-nums">
                        {formatCurrency(p.price)}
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
            title="No active products"
            description="Products published by approved sellers will appear here."
          />
        )}
      </div>
    </PageTransition>
  );
}
