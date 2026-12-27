import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Boxes, Save } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { EmptyState, ErrorState } from '@/components/common';
import { Badge, Button, Card, Input, Skeleton } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { inventoryApi, productApi } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { ApiError } from '@/utils/problemDetail';
import type { ProductView } from '@/types/api';
import { SellerStatusBanner } from './SellerStatusBanner';

function InventoryRow({ product }: { product: ProductView }) {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const { data: stock, isLoading } = useQuery({
    queryKey: QUERY_KEYS.inventory(product.id),
    queryFn: () => inventoryApi.get(product.id),
  });

  const [draft, setDraft] = useState<string | null>(null);
  const currentQty = stock?.quantity ?? 0;
  const displayValue = draft ?? String(currentQty);

  const updateMutation = useMutation({
    mutationFn: (qty: number) => inventoryApi.update(product.id, qty),
    onSuccess: (updated) => {
      queryClient.setQueryData(QUERY_KEYS.inventory(product.id), updated);
      setDraft(null);
      pushToast({
        variant: 'success',
        title: 'Stock updated',
        description: `${product.name} now has ${updated.quantity} unit(s).`,
      });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Stock update failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  const levelTone = currentQty === 0 ? 'danger' : currentQty <= 5 ? 'warning' : 'success';
  const levelLabel = currentQty === 0 ? 'Out of Stock' : currentQty <= 5 ? 'Low Stock' : 'In Stock';
  const barPct = Math.min(100, Math.round((currentQty / 50) * 100));
  const barColor =
    currentQty === 0 ? 'bg-danger-600' : currentQty <= 5 ? 'bg-warning-600' : 'bg-success-600';

  return (
    <Card className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-48 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-base font-bold text-navy-900">{product.name}</h3>
          <Badge tone={levelTone} dot>
            {isLoading ? '...' : levelLabel}
          </Badge>
        </div>
        <p className="font-mono text-xs text-ink-muted">{product.sku}</p>
        <div className="h-2 max-w-xs overflow-hidden rounded-full bg-surface-muted">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${barPct}%` }}
            transition={{ duration: 0.5 }}
            className={`h-full rounded-full ${barColor}`}
          />
        </div>
      </div>

      <div className="flex items-end gap-2.5">
        <div className="w-28">
          <Input
            label="Quantity"
            type="number"
            min={0}
            value={displayValue}
            onChange={(e) => setDraft(e.target.value)}
            disabled={isLoading}
          />
        </div>
        <Button
          size="md"
          isLoading={updateMutation.isPending}
          disabled={isLoading || draft === null || Number(draft) < 0 || Number(draft) === currentQty}
          onClick={() => updateMutation.mutate(Number(displayValue))}
          leftIcon={<Save className="h-4 w-4" />}
        >
          Update
        </Button>
      </div>
    </Card>
  );
}

export function InventoryPage() {
  const sellerProfile = useAuthStore((s) => s.sellerProfile);
  const isApproved = sellerProfile?.status === 'APPROVED';

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.myProducts(0, 100),
    queryFn: () => productApi.mine(0, 100),
    enabled: isApproved,
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        <SellerStatusBanner />
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Inventory Control</h2>
          <p className="text-sm text-ink-muted">
            Updates execute under pessimistic row locks to avoid race conditions with active
            checkouts.
          </p>
        </div>

        {!isApproved ? (
          <Card className="py-10 text-center text-sm text-ink-muted">
            Inventory controls unlock once your seller account is approved.
          </Card>
        ) : isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState title="Could not load inventory" error={error} onRetry={() => refetch()} />
        ) : data && data.items.length > 0 ? (
          <div className="space-y-3">
            {data.items.map((product) => (
              <InventoryRow key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Boxes}
            title="No products to track"
            description="Create products first to manage stock levels here."
          />
        )}
      </div>
    </PageTransition>
  );
}
