import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ApiError } from '@/utils/problemDetail';
import { cn } from '@/utils/cn';

interface ErrorStateProps {
  title?: string;
  error?: unknown;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Unable to load content',
  error,
  onRetry,
  className,
}: ErrorStateProps) {
  const message =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'An unexpected error occurred while communicating with the server.';

  const statusCode = error instanceof ApiError && error.status > 0 ? error.status : null;

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-danger-200 bg-danger-50/60 px-6 py-12 text-center',
        className,
      )}
    >
      <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl bg-danger-50 text-danger-600 ring-1 ring-danger-200">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-bold text-navy-900">
        {title}
        {statusCode ? ` (${statusCode})` : ''}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-secondary">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          className="mt-5"
        >
          Try again
        </Button>
      )}
    </div>
  );
}
