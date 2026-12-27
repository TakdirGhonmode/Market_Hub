import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Store } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { EmptyState, ErrorState, SellerStatusBadge } from '@/components/common';
import { Button, Card, Skeleton, Tabs } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { adminUserApi } from '@/services';
import { useUiStore } from '@/store/uiStore';
import { ApiError } from '@/utils/problemDetail';
import type { SellerStatus } from '@/types/api';

type Filter = 'ALL' | SellerStatus;

export function AdminSellersPage() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const [filter, setFilter] = useState<Filter>('ALL');

  const { data: sellers, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.adminSellers,
    queryFn: adminUserApi.listSellers,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: SellerStatus }) =>
      adminUserApi.setSellerStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminSellers });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminUsers });
      pushToast({
        variant: 'success',
        title: `${updated.storeName} → ${updated.status}`,
        description:
          updated.status === 'APPROVED'
            ? 'The owner account has been upgraded to SELLER.'
            : 'Seller permissions updated immediately.',
      });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Status update failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  const filtered = useMemo(() => {
    if (!sellers) return [];
    if (filter === 'ALL') return sellers;
    return sellers.filter((s) => s.status === filter);
  }, [sellers, filter]);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">Seller Moderation</h2>
          <p className="text-sm text-ink-muted">
            Approving a seller upgrades their user role to SELLER and unlocks storefront tools.
            Suspending blocks all catalog &amp; fulfillment actions.
          </p>
        </div>

        <Tabs<Filter>
          layoutGroupId="admin-sellers-filter"
          value={filter}
          onChange={setFilter}
          items={[
            { id: 'ALL', label: 'All', count: sellers?.length ?? 0 },
            { id: 'PENDING', label: 'Pending' },
            { id: 'APPROVED', label: 'Approved' },
            { id: 'SUSPENDED', label: 'Suspended' },
          ]}
        />

        {isLoading ? (
          <Skeleton className="h-56 rounded-2xl" />
        ) : isError ? (
          <ErrorState title="Could not load sellers" error={error} onRetry={() => refetch()} />
        ) : filtered.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((s) => (
              <Card key={s.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        {s.storeName}
                      </h3>
                      <p className="text-xs text-ink-muted">
                        Seller #{s.id} &middot; User #{s.userId}
                      </p>
                    </div>
                    <SellerStatusBadge status={s.status} />
                  </div>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {s.description || 'No store description provided.'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                  {s.status !== 'APPROVED' && (
                    <Button
                      size="sm"
                      isLoading={statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ id: s.id, status: 'APPROVED' })}
                    >
                      Approve
                    </Button>
                  )}
                  {s.status !== 'SUSPENDED' && (
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ id: s.id, status: 'SUSPENDED' })}
                    >
                      Suspend
                    </Button>
                  )}
                  {s.status !== 'PENDING' && (
                    <Button
                      variant="outline"
                      size="sm"
                      isLoading={statusMutation.isPending}
                      onClick={() => statusMutation.mutate({ id: s.id, status: 'PENDING' })}
                    >
                      Set Pending
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Store}
            title="No seller profiles here"
            description="Customer seller applications will appear here for approval."
          />
        )}
      </div>
    </PageTransition>
  );
}
