import type { PropsWithChildren } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import type { Role } from '@/types/api';
import { useAuthStore } from '@/store/authStore';
import { getDashboardPathForRole } from '@/hooks/roleHome';
import { Button } from '@/components/ui/Button';

interface RoleGuardProps extends PropsWithChildren {
  allowedRoles: Role[];
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const user = useAuthStore((s) => s.user);

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="container-page flex min-h-[65vh] items-center justify-center py-16">
        <div className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-50 text-danger-600 ring-1 ring-danger-200">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-navy-900">Access Restricted</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Your account role ({user?.role ?? 'Guest'}) does not have permission to view this
            section. MarketHub enforces strict separation between customer, seller, and admin
            workflows.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={getDashboardPathForRole(user?.role)}>
              <Button>Go to My Dashboard</Button>
            </Link>
            <Link to="/">
              <Button variant="outline">Back to Store</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
