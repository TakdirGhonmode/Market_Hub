import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface PaginationProps {
  page: number; // 0-indexed (matches backend PageView)
  size: number;
  total: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

export function Pagination({ page, size, total, onPageChange, className }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / size));
  if (totalPages <= 1) return null;

  const start = Math.max(0, page - 2);
  const end = Math.min(totalPages - 1, page + 2);
  const pages: number[] = [];
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex flex-wrap items-center justify-between gap-4 pt-4', className)}
    >
      <p className="text-xs font-medium text-ink-muted tabular-nums">
        Page {page + 1} of {totalPages} &middot; {total.toLocaleString('en-IN')} total items
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 0}
          aria-label="Previous page"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-navy-900 transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              'inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg border px-2.5 text-xs font-semibold tabular-nums transition-colors',
              p === page
                ? 'border-navy-900 bg-navy-900 text-white'
                : 'border-border bg-surface text-ink-secondary hover:border-navy-300 hover:text-navy-900',
            )}
          >
            {p + 1}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Next page"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-navy-900 transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
