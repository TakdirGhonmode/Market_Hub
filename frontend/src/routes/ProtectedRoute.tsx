import type { PropsWithChildren } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { LoadingScreen } from '@/components/animations';
import { ROUTES } from '@/constants/routes';

export function ProtectedRoute({ children }: PropsWithChildren) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const location = useLocation();

  if (token && !isHydrated) {
    return <LoadingScreen label="Verifying your session" />;
  }

  if (!token || !user) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
}
