import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, rows = 4, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold tracking-wide text-ink-secondary uppercase"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          aria-invalid={Boolean(error)}
          className={cn(
            'w-full resize-y rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink transition-all duration-200 placeholder:text-ink-subtle focus:border-navy-800 focus:ring-3 focus:ring-navy-900/8 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',
            error ? 'border-danger-600 ring-2 ring-danger-600/12' : 'border-border-strong hover:border-navy-300',
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-danger-700">{error}</p>
        ) : hint ? (
          <p className="text-xs text-ink-muted">{hint}</p>
        ) : null}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
