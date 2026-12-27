import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Store, User } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { SellerStatusBadge } from '@/components/common';
import { Button, Card, Input, Textarea } from '@/components/ui';
import { userApi } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { ApiError } from '@/utils/problemDetail';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const sellerProfile = useAuthStore((s) => s.sellerProfile);
  const setUser = useAuthStore((s) => s.setUser);
  const setSellerProfile = useAuthStore((s) => s.setSellerProfile);
  const pushToast = useUiStore((s) => s.pushToast);

  const [name, setName] = useState(user?.name ?? '');
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [applyError, setApplyError] = useState<string | null>(null);

  const renameMutation = useMutation({
    mutationFn: () => userApi.updateProfile({ name: name.trim() }),
    onSuccess: (updated) => {
      setUser(updated);
      pushToast({ variant: 'success', title: 'Profile updated' });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Update failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  const applyMutation = useMutation({
    mutationFn: () =>
      userApi.applySeller({
        storeName: storeName.trim(),
        description: description.trim() || undefined,
      }),
    onSuccess: (seller) => {
      setSellerProfile(seller);
      setStoreName('');
      setDescription('');
      setApplyError(null);
      pushToast({
        variant: 'success',
        title: 'Seller application submitted',
        description: 'An admin will review your store request shortly.',
      });
    },
    onError: (err) => {
      setApplyError(err instanceof ApiError ? err.message : 'Application failed.');
    },
  });

  return (
    <PageTransition>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-5">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-accent-600" />
            <h2 className="font-display text-lg font-bold text-navy-900">Account Details</h2>
          </div>

          <Input
            label="Display Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
          />
          <Input label="Email Address" value={user?.email ?? ''} disabled />
          <Button
            isLoading={renameMutation.isPending}
            disabled={!name.trim() || name.trim() === user?.name}
            onClick={() => renameMutation.mutate()}
          >
            Save Profile
          </Button>
        </Card>

        <Card className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Store className="h-5 w-5 text-accent-600" />
              <h2 className="font-display text-lg font-bold text-navy-900">Seller Application</h2>
            </div>
            {sellerProfile && <SellerStatusBadge status={sellerProfile.status} />}
          </div>

          {sellerProfile ? (
            <div className="space-y-3 rounded-xl border border-border bg-surface-subtle p-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-ink-muted">Store Name</p>
                <p className="font-display text-base font-bold text-navy-900">
                  {sellerProfile.storeName}
                </p>
              </div>
              {sellerProfile.description && (
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Description</p>
                  <p className="text-ink-secondary">{sellerProfile.description}</p>
                </div>
              )}
              <p className="text-xs leading-relaxed text-ink-muted">
                Once approved by an administrator, your account role upgrades to{' '}
                <strong>SELLER</strong> automatically. Refresh the page to switch to Seller Studio.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-ink-muted">
                Apply to sell on MarketHub. Note: once approved, your account switches strictly to
                a Seller account and cannot place buyer orders.
              </p>
              <Input
                label="Store Name"
                placeholder="e.g., Horizon Audio Studio"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                maxLength={120}
              />
              <Textarea
                label="Store Description"
                rows={3}
                maxLength={1000}
                placeholder="Briefly describe the products you plan to list..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {applyError && (
                <p className="rounded-xl border border-danger-200 bg-danger-50 px-3 py-2 text-xs font-medium text-danger-700">
                  {applyError}
                </p>
              )}
              <Button
                variant="accent"
                isLoading={applyMutation.isPending}
                onClick={() => {
                  if (!storeName.trim()) {
                    setApplyError('Store name is required.');
                    return;
                  }
                  setApplyError(null);
                  applyMutation.mutate();
                }}
              >
                Submit Application
              </Button>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  );
}
