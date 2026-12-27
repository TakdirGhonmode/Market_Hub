import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { Button, Card, Input } from '@/components/ui';
import { authApi, userApi } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { getDashboardPathForRole } from '@/hooks/roleHome';
import { ROUTES } from '@/constants/routes';
import { ApiError } from '@/utils/problemDetail';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const setSellerProfile = useAuthStore((s) => s.setSellerProfile);
  const pushToast = useUiStore((s) => s.pushToast);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const from = (location.state as { from?: string } | null)?.from;

  const loginMutation = useMutation({
    mutationFn: () => authApi.login({ email: email.trim(), password }),
    onSuccess: async (res) => {
      setSession(res.token, res.user);
      if (res.user.role === 'CUSTOMER' || res.user.role === 'SELLER') {
        try {
          const seller = await userApi.mySeller();
          setSellerProfile(seller);
        } catch {
          setSellerProfile(null);
        }
      } else {
        setSellerProfile(null);
      }
      pushToast({
        variant: 'success',
        title: `Welcome back, ${res.user.name}`,
      });
      navigate(from || getDashboardPathForRole(res.user.role), { replace: true });
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError('Unable to sign in. Please try again.');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};
    if (!email.trim()) errors.email = 'Email is required.';
    if (!password) errors.password = 'Password is required.';
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    loginMutation.mutate();
  };

  return (
    <PageTransition>
      <Card padding="lg" className="shadow-md">
        <div className="mb-6 space-y-1.5">
          <h1 className="font-display text-2xl font-extrabold text-navy-900">Sign in</h1>
          <p className="text-sm text-ink-muted">
            Access your MarketHub customer, seller, or admin workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            leftIcon={<Lock className="h-4 w-4" />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
          />

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-700"
            >
              {formError}
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            isLoading={loginMutation.isPending}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          New to MarketHub?{' '}
          <Link
            to={ROUTES.REGISTER}
            className="font-semibold text-navy-900 hover:text-accent-600"
          >
            Create an account
          </Link>
        </p>
      </Card>
    </PageTransition>
  );
}
