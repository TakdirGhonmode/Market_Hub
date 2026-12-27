import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { Button, Card, Input } from '@/components/ui';
import { authApi } from '@/services';
import { useUiStore } from '@/store/uiStore';
import { ROUTES } from '@/constants/routes';
import { ApiError } from '@/utils/problemDetail';

function passwordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-border' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score, label: 'Weak', color: 'bg-danger-600' };
  if (score === 2) return { score, label: 'Fair', color: 'bg-warning-600' };
  if (score === 3) return { score, label: 'Good', color: 'bg-info-600' };
  return { score, label: 'Strong', color: 'bg-success-600' };
}

export function RegisterPage() {
  const navigate = useNavigate();
  const pushToast = useUiStore((s) => s.pushToast);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const strength = useMemo(() => passwordStrength(password), [password]);

  const registerMutation = useMutation({
    mutationFn: () =>
      authApi.register({
        name: name.trim(),
        email: email.trim(),
        password,
      }),
    onSuccess: () => {
      pushToast({
        variant: 'success',
        title: 'Account created',
        description: 'Sign in with your new credentials to get started.',
      });
      navigate(ROUTES.LOGIN, { replace: true });
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError('Registration failed. Please try again.');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = 'Full name is required.';
    if (name.trim().length > 100) errors.name = 'Name must be 100 characters or less.';
    if (!email.trim()) errors.email = 'Email is required.';
    if (password.length < 8 || password.length > 72) {
      errors.password = 'Password must be between 8 and 72 characters.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    registerMutation.mutate();
  };

  return (
    <PageTransition>
      <Card padding="lg" className="shadow-md">
        <div className="mb-6 space-y-1.5">
          <h1 className="font-display text-2xl font-extrabold text-navy-900">Create account</h1>
          <p className="text-sm text-ink-muted">
            Start as a customer — you can apply to open a seller store anytime from your profile.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Full Name"
            autoComplete="name"
            placeholder="Your full name"
            leftIcon={<User className="h-4 w-4" />}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={fieldErrors.name}
          />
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
          <div className="space-y-2">
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              leftIcon={<Lock className="h-4 w-4" />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
            />
            {password && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        bar <= strength.score ? strength.color : 'bg-surface-muted'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] font-medium text-ink-muted">
                  Password strength: <span className="font-semibold text-navy-900">{strength.label}</span>
                </p>
              </div>
            )}
          </div>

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
            isLoading={registerMutation.isPending}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="font-semibold text-navy-900 hover:text-accent-600">
            Sign in
          </Link>
        </p>
      </Card>
    </PageTransition>
  );
}
