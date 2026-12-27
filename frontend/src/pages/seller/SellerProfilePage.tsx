import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Info, Store, User } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { SellerStatusBadge } from '@/components/common';
import { Button, Card, Input } from '@/components/ui';
import { userApi } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { ApiError } from '@/utils/problemDetail';
import { SellerStatusBanner } from './SellerStatusBanner';

export function SellerProfilePage() {
  const user = useAuthStore((s) => s.user);
  const sellerProfile = useAuthStore((s) => s.sellerProfile);
  const setUser = useAuthStore((s) => s.setUser);
  const pushToast = useUiStore((s) => s.pushToast);

  const [name, setName] = useState(user?.name ?? '');

  const renameMutation = useMutation({
    mutationFn: () => userApi.updateProfile({ name: name.trim() }),
    onSuccess: (updated) => {
      setUser(updated);
      pushToast({ variant: 'success', title: 'Display name updated' });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Update failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        <SellerStatusBanner />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="h-5 w-5 text-accent-600" />
                <h2 className="font-display text-lg font-bold text-navy-900">Store Profile</h2>
              </div>
              {sellerProfile && <SellerStatusBadge status={sellerProfile.status} />}
            </div>

            {sellerProfile ? (
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Store Name</p>
                  <p className="font-display text-base font-bold text-navy-900">
                    {sellerProfile.storeName}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Description</p>
                  <p className="text-ink-secondary">
                    {sellerProfile.description || 'No description provided.'}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink-muted">No seller profile record returned.</p>
            )}

            <div className="flex items-start gap-2.5 rounded-xl border border-info-200 bg-info-50 p-3 text-xs text-info-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Store name and description are read-only because the backend does not expose a{' '}
                <code>PUT /api/sellers/me</code> endpoint.
              </p>
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-accent-600" />
              <h2 className="font-display text-lg font-bold text-navy-900">Account Owner</h2>
            </div>
            <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email Address" value={user?.email ?? ''} disabled />
            <Button
              isLoading={renameMutation.isPending}
              disabled={!name.trim() || name.trim() === user?.name}
              onClick={() => renameMutation.mutate()}
            >
              Update Display Name
            </Button>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
