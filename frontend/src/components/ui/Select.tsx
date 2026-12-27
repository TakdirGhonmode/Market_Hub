import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, placeholder, id, ...props }, ref) => {
    const autoId = useId();
    const selectId = id ?? autoId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold tracking-wide text-ink-secondary uppercase"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error)}
            className={cn(
              'h-11 w-full cursor-pointer appearance-none rounded-xl border bg-surface bg-none pr-10 pl-3.5 text-sm text-ink transition-all duration-200 [-moz-appearance:none] [-webkit-appearance:none] focus:border-navy-800 focus:ring-3 focus:ring-navy-900/8 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',
              error ? 'border-danger-600' : 'border-border-strong hover:border-navy-300',
              className,
            )}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
        </div>
        {error && <p className="text-xs font-medium text-danger-700">{error}</p>}
      </div>
    );
  },
);

Select.displayName = 'Select';
