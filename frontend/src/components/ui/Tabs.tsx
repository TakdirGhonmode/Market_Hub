import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import { SPRING_SNAPPY } from '@/components/animations/motion';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  layoutGroupId: string;
  variant?: 'pill' | 'underline';
  className?: string;
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  layoutGroupId,
  variant = 'pill',
  className,
}: TabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        className={cn('flex items-center gap-6 overflow-x-auto border-b border-border', className)}
      >
        {items.map((item) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.id)}
              className={cn(
                'relative flex shrink-0 cursor-pointer items-center gap-2 pb-3 text-sm font-semibold transition-colors',
                active ? 'text-navy-900' : 'text-ink-muted hover:text-navy-700',
              )}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                    active ? 'bg-navy-100 text-navy-900' : 'bg-surface-muted text-ink-muted',
                  )}
                >
                  {item.count}
                </span>
              )}
              {active && (
                <motion.span
                  layoutId={`${layoutGroupId}-underline`}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-navy-900"
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-surface-subtle p-1',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              'relative z-10 flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm',
              active ? 'text-white' : 'text-ink-secondary hover:text-navy-900',
            )}
          >
            {active && (
              <motion.span
                layoutId={`${layoutGroupId}-pill`}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 -z-10 rounded-lg bg-navy-900 shadow-xs"
              />
            )}
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                  active ? 'bg-white/20 text-white' : 'bg-surface text-ink-muted',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
