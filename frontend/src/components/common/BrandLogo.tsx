import { cn } from '@/utils/cn';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

const iconSizes = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
};

const textSizes = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-2xl',
};

export function BrandLogo({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className,
}: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-xl transition-transform duration-300',
          iconSizes[size],
          isLight
            ? 'bg-white/12 text-white ring-1 ring-white/20'
            : 'bg-navy-900 text-white shadow-xs',
        )}
      >
        <svg viewBox="0 0 36 36" fill="none" className="h-[62%] w-[62%]" aria-hidden="true">
          <path
            d="M6.5 25.5V12L18 19.2L29.5 12V25.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="9.5" r="2.6" fill="#DD8B42" />
        </svg>
      </span>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display font-extrabold tracking-tight',
            textSizes[size],
            isLight ? 'text-white' : 'text-navy-900',
          )}
        >
          Market<span className={isLight ? 'text-accent-300' : 'text-accent-600'}>Hub</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 text-[10px] font-semibold tracking-[0.18em] uppercase',
              isLight ? 'text-navy-200' : 'text-ink-muted',
            )}
          >
            Curated Commerce
          </span>
        )}
      </div>
    </div>
  );
}
