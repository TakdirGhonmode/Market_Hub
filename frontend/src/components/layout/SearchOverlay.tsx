import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useCategories, useProducts } from '@/hooks/useCatalog';
import { useDebounce } from '@/hooks/useDebounce';
import { useUiStore } from '@/store/uiStore';
import { productDetailPath, ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/formatCurrency';
import { EASE_PREMIUM } from '@/components/animations/motion';
import { ProductArtwork } from '@/components/common/ProductArtwork';

export function SearchOverlay() {
  const open = useUiStore((s) => s.searchOpen);
  const setOpen = useUiStore((s) => s.setSearchOpen);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query.trim(), 240);

  const { data: categories } = useCategories();
  const { data: results, isFetching } = useProducts(
    {
      q: debounced,
      size: 6,
      sortBy: 'name',
      direction: 'asc',
    },
    open && debounced.length > 0,
  );

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    navigate(trimmed ? `${ROUTES.PRODUCTS}?q=${encodeURIComponent(trimmed)}` : ROUTES.PRODUCTS);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Search marketplace"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-navy-950/55 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.32, ease: EASE_PREMIUM }}
            className="relative z-10 w-full border-b border-border bg-surface shadow-xl"
          >
            <div className="container-page py-5 sm:py-6">
              <form onSubmit={handleSubmit} className="flex items-center gap-3">
                <Search className="h-5 w-5 shrink-0 text-navy-700" aria-hidden="true" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products by name..."
                  className="h-12 flex-1 bg-transparent font-display text-lg font-medium text-navy-900 placeholder:text-ink-subtle focus:outline-none sm:text-xl"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-ink-muted hover:bg-surface-muted hover:text-navy-900"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  className="hidden cursor-pointer items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-800 sm:inline-flex"
                >
                  Search
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close search"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border text-ink-secondary transition-colors hover:bg-surface-muted hover:text-navy-900"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </form>

              {/* Quick Categories */}
              {categories && categories.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                    Categories:
                  </span>
                  {categories.slice(0, 6).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`${ROUTES.PRODUCTS}?categoryId=${cat.id}`);
                      }}
                      className="cursor-pointer rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-semibold text-ink-secondary transition-colors hover:border-navy-300 hover:bg-navy-50 hover:text-navy-900"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Live Results */}
              <div className="mt-5">
                {debounced.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>
                        {isFetching
                          ? 'Searching live catalog...'
                          : `${results?.total ?? 0} result${(results?.total ?? 0) === 1 ? '' : 's'} for "${debounced}"`}
                      </span>
                      <button
                        type="button"
                        onClick={handleSubmit}
                        className="cursor-pointer font-semibold text-navy-900 hover:text-accent-600"
                      >
                        View all results &rarr;
                      </button>
                    </div>

                    {results && results.items.length > 0 ? (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {results.items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              navigate(productDetailPath(item.id));
                            }}
                            className="group flex cursor-pointer items-center gap-3.5 rounded-xl border border-border bg-surface p-2.5 text-left transition-all hover:border-navy-300 hover:bg-surface-subtle hover:shadow-xs"
                          >
                            <ProductArtwork
                              name={item.name}
                              seed={item.id}
                              size="sm"
                              className="h-14 w-14 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-sm font-bold text-navy-900 group-hover:text-accent-700">
                                {item.name}
                              </p>
                              <p className="truncate text-xs text-ink-muted">{item.storeName}</p>
                              <p className="mt-0.5 text-xs font-bold text-navy-900 tabular-nums">
                                {formatCurrency(item.price)}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : !isFetching ? (
                      <p className="rounded-xl border border-dashed border-border bg-surface-subtle px-4 py-6 text-center text-sm text-ink-muted">
                        No active products matched &ldquo;{debounced}&rdquo;.
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Type a product name to search live inventory from approved sellers.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
