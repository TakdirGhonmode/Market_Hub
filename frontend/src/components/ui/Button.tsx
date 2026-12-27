import { forwardRef, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { SPRING_SNAPPY } from '@/components/animations/motion';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-navy-900 text-white shadow-sm hover:bg-navy-800 border border-navy-900 active:bg-navy-950',
  secondary:
    'bg-navy-50 text-navy-900 border border-navy-100 hover:bg-navy-100 hover:border-navy-200',
  accent:
    'bg-accent-600 text-white shadow-sm hover:bg-accent-700 border border-accent-600',
  outline:
    'bg-surface text-navy-900 border border-border-strong hover:border-navy-400 hover:bg-surface-subtle',
  ghost: 'bg-transparent text-ink-secondary hover:bg-surface-muted hover:text-navy-900 border border-transparent',
  danger:
    'bg-danger-600 text-white shadow-sm hover:bg-danger-700 border border-danger-600',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs font-semibold gap-1.5 rounded-lg',
  md: 'h-10.5 px-4.5 text-sm font-semibold gap-2 rounded-xl',
  lg: 'h-12 px-6 text-sm font-semibold gap-2.5 rounded-xl',
  icon: 'h-10 w-10 rounded-xl p-0 justify-center',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        whileHover={isDisabled ? undefined : { y: -1 }}
        whileTap={isDisabled ? undefined : { scale: 0.975, y: 0 }}
        transition={SPRING_SNAPPY}
        className={cn(
          'relative inline-flex cursor-pointer items-center justify-center whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 disabled:cursor-not-allowed disabled:opacity-55',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
        )}
        {children}
        {!isLoading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';
