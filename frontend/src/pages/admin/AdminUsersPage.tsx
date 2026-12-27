import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Users } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { EmptyState, ErrorState, RoleBadge } from '@/components/common';
import { Badge, Button, Card, Input, Skeleton, Tabs } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { adminUserApi } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { ApiError } from '@/utils/problemDetail';
import type { Role } from '@/types/api';

type RoleFilter = 'ALL' | Role;

export function AdminUsersPage() {
  const queryClient = useQueryClient();
  const me = useAuthStore((s) => s.user);
  const pushToast = useUiStore((s) => s.pushToast);

  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [query, setQuery] = useState('');

  const { data: users, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.adminUsers,
    queryFn: adminUserApi.listUsers,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) =>
      adminUserApi.setUserEnabled(id, enabled),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminUsers });
      pushToast({
        variant: 'info',
        title: updated.enabled ? 'User enabled' : 'User disabled',
        description: `${updated.name} (${updated.email})`,
      });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Status change failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (users ?? []).filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, roleFilter, query]);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">User Management</h2>
            <p className="text-sm text-ink-muted">
              Review all accounts and enable or suspend access (self-modification blocked server-side).
            </p>
          </div>
          <div className="w-full sm:w-64">
            <Input
              placeholder="Search name or email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
        </div>

        <Tabs<RoleFilter>
          layoutGroupId="admin-users-role"
          value={roleFilter}
          onChange={setRoleFilter}
          items={[
            { id: 'ALL', label: 'All', count: users?.length ?? 0 },
            { id: 'CUSTOMER', label: 'Customers' },
            { id: 'SELLER', label: 'Sellers' },
            { id: 'ADMIN', label: 'Admins' },
          ]}
        />

        {isLoading ? (
          <Skeleton className="h-64 rounded-2xl" />
        ) : isError ? (
          <ErrorState title="Could not load users" error={error} onRetry={() => refetch()} />
        ) : filtered.length > 0 ? (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-subtle text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Account</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((u) => {
                    const isSelf = me?.id === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-surface-subtle/60">
                        <td className="px-5 py-4 font-display font-bold text-navy-900">
                          {u.name}
                          {isSelf && (
                            <span className="ml-2 text-[10px] font-semibold text-accent-600 uppercase">
                              You
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-ink-secondary">{u.email}</td>
                        <td className="px-5 py-4">
                          <RoleBadge role={u.role} />
                        </td>
                        <td className="px-5 py-4">
                          <Badge tone={u.enabled ? 'success' : 'danger'} dot>
                            {u.enabled ? 'Enabled' : 'Disabled'}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Button
                            variant={u.enabled ? 'outline' : 'primary'}
                            size="sm"
                            disabled={isSelf || toggleMutation.isPending}
                            onClick={() => toggleMutation.mutate({ id: u.id, enabled: !u.enabled })}
                          >
                            {u.enabled ? 'Disable' : 'Enable'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <EmptyState icon={Users} title="No users match your filter" description="Adjust search or role filter." />
        )}
      </div>
    </PageTransition>
  );
}
