import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({
  className,
  interactive = false,
  padding = 'md',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-surface shadow-xs',
        paddingClasses[padding],
        interactive &&
          'transition-all duration-300 ease-out hover:-translate-y-1 hover:border-navy-200 hover:shadow-md',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
